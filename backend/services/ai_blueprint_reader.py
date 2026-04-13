import os
import json
import re
import logging
import asyncio
from dotenv import load_dotenv

from google import genai
from google.genai import types
from google.genai.errors import ServerError, ClientError

load_dotenv()

logger = logging.getLogger(__name__)

client = genai.Client(
    api_key=os.getenv("GOOGLE_API_KEY")
)

# -----------------------------
# MODEL ROUTING
# -----------------------------
OCR_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash-lite",
]

REASONING_MODEL = "gemini-2.5-pro"

# -----------------------------
# OCR PROMPT
# -----------------------------
EXTRACT_PROMPT = """
You are a construction blueprint analyzer.

Look at this blueprint image and extract:

1. Total area (in sq ft)
2. Room names and their dimensions
3. Building type (residential/commercial/industrial)
4. Number of floors
5. Confidence score

Return ONLY valid JSON in this exact format:

{
  "total_area": 6625,
  "building_type": "commercial",
  "floors": 1,
  "rooms": [
    {"name": "bedroom", "area": 150}
  ],
  "confidence": 0.85
}
"""

# -----------------------------
# OCR MODEL RUNNER
# -----------------------------
async def run_ocr(contents: list):
    for model_name in OCR_MODELS:
        for attempt in range(3):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=contents
                )

                logger.info(
                    "OCR success | model=%s | attempt=%d",
                    model_name,
                    attempt + 1
                )

                return response.text, model_name

            except ServerError as e:
                # 503 / overloaded model
                if "503" in str(e) or "UNAVAILABLE" in str(e):
                    wait = 2 ** attempt
                    logger.warning(
                        "[%s] overloaded (503), retrying in %ds",
                        model_name,
                        wait
                    )
                    await asyncio.sleep(wait)
                    continue

                logger.warning("[%s] server error: %s", model_name, e)
                break

            except ClientError as e:
                # 429 / quota exhausted
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                    logger.warning(
                        "[%s] quota exhausted, switching model",
                        model_name
                    )
                    break

                logger.error("[%s] client error: %s", model_name, e)
                break

            except Exception as e:
                logger.error("[%s] unexpected error: %s", model_name, e)
                break

    return None, "all_failed"

# -----------------------------
# BLUEPRINT ANALYZER
# -----------------------------
async def analyze_blueprint(image_path: str) -> dict:
    try:
        with open(image_path, "rb") as f:
            image_data = f.read()

        ext = image_path.split(".")[-1].lower()
        mime = f"image/{'jpeg' if ext in ('jpg', 'jpeg') else ext}"

        contents = [
            EXTRACT_PROMPT,
            types.Part.from_bytes(
                data=image_data,
                mime_type=mime
            )
        ]

        text, model_used = await run_ocr(contents)

        if text is None:
            return {
                "error": "AI temporarily unavailable",
                "message": "All OCR models are busy or quota exhausted.",
                "retry_after_seconds": 60
            }

        logger.info("Raw OCR response from %s: %s", model_used, text)

        # Safe JSON extraction
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if not match:
            return {
                "error": "No valid JSON found in AI response",
                "raw": text
            }

        result = json.loads(match.group())
        result["_model_used"] = model_used

        return result

    except Exception as e:
        logger.exception("Blueprint analysis failed")
        return {"error": str(e)}

# -----------------------------
# FUTURE BOQ REASONING
# -----------------------------
async def analyze_boq(boq_data: dict) -> dict:
    prompt = f"""
You are a construction cost analyst.

Analyze this BOQ:

{json.dumps(boq_data, indent=2)}

Check for:
1. Cost anomalies
2. Missing materials
3. Compliance issues
4. Optimization suggestions

Return ONLY JSON:
{{
  "anomalies": [],
  "compliance_issues": [],
  "suggestions": [],
  "risk_score": 0.0
}}
"""

    try:
        response = client.models.generate_content(
            model=REASONING_MODEL,
            contents=[prompt]
        )

        text = response.text

        match = re.search(r"\{.*\}", text, re.DOTALL)
        if not match:
            return {"error": "Invalid BOQ reasoning output"}

        return json.loads(match.group())

    except Exception as e:
        logger.exception("BOQ reasoning failed")
        return {"error": str(e)}