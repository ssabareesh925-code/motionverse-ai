
"""
=========================================================
MOTIONVERSE AI — LOCAL GENERATION SERVER
File: backend/app.py
Version: 1.0

Engine: FastAPI + ComfyUI
Purpose: Real AI image generation bridge

Endpoints:
GET  /                 Server information
GET  /api/health       Check ComfyUI connection
GET  /api/checkpoints  Available AI models
POST /api/generate     Start image generation
GET  /api/status/{id}  Check generation progress
GET  /api/image        Retrieve generated artwork

IMPORTANT:
ComfyUI must be running locally.
=========================================================
"""

from __future__ import annotations

import os
import math
import logging
from typing import Optional
from urllib.parse import urlencode

import httpx

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field


# ========================================================
# CONFIGURATION
# ========================================================

APP_NAME = "MOTIONVERSE AI"
APP_VERSION = "1.0.0"

COMFYUI_URL = os.getenv(
    "COMFYUI_URL",
    "http://127.0.0.1:8188"
).rstrip("/")

COMFYUI_TIMEOUT = float(
    os.getenv("COMFYUI_TIMEOUT", "30")
)

DEFAULT_STEPS = 25
DEFAULT_CFG = 7.0

# Optional: specify an exact installed checkpoint filename.
# Example: realisticVision.safetensors
CHECKPOINT_NAME = os.getenv(
    "MOTIONVERSE_CHECKPOINT",
    ""
).strip()

# For local development, "*" permits a GitHub Pages frontend.
# Restrict this to your actual website origin in production.
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "*"
).split(",")


# ========================================================
# LOGGING
# ========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("motionverse")


# ========================================================
# APPLICATION
# ========================================================

app = FastAPI(
    title="MOTIONVERSE AI Generation API",
    description="Local AI image generation server powered by ComfyUI.",
    version=APP_VERSION
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in ALLOWED_ORIGINS
        if origin.strip()
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


# ========================================================
# REQUEST MODEL
# ========================================================

class ImageGenerationRequest(BaseModel):

    prompt: str = Field(
        min_length=3,
        max_length=5000
    )

    negative_prompt: str = Field(
        default="",
        max_length=3000
    )

    style: str = "Digital Art"

    aspect_ratio: str = "1:1"

    resolution: int = Field(
        default=1024,
        ge=512,
        le=2048
    )

    quality: str = "High"

    lighting: str = "Cinematic"

    color: str = "Vibrant"

    steps: int = Field(
        default=DEFAULT_STEPS,
        ge=1,
        le=50
    )

    cfg: float = Field(
        default=DEFAULT_CFG,
        ge=1,
        le=20
    )

    seed: Optional[int] = Field(
        default=None,
        ge=0,
        le=4294967295
    )


# ========================================================
# HTTP CLIENT
# ========================================================

async def comfy_request(
    method: str,
    path: str,
    **kwargs
):

    url = f"{COMFYUI_URL}{path}"

    try:
        async with httpx.AsyncClient(
            timeout=COMFYUI_TIMEOUT
        ) as client:

            response = await client.request(
                method,
                url,
                **kwargs
            )

            response.raise_for_status()

            return response

    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail=(
                "ComfyUI is not running. "
                "Start ComfyUI and try again."
            )
        )

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="ComfyUI request timed out."
        )

    except httpx.HTTPStatusError as error:
        logger.error(
            "ComfyUI error: %s",
            error.response.text[:1000]
        )

        raise HTTPException(
            status_code=502,
            detail="ComfyUI returned an unsuccessful response."
        )


# ========================================================
# MODEL DISCOVERY
# ========================================================

async def get_checkpoints():

    response = await comfy_request(
        "GET",
        "/object_info/CheckpointLoaderSimple"
    )

    data = response.json()

    try:
        return data[
            "CheckpointLoaderSimple"
        ]["input"]["required"]["ckpt_name"][0]

    except (KeyError, IndexError, TypeError):
        raise HTTPException(
            status_code=502,
            detail="Unable to discover installed checkpoints."
        )


async def select_checkpoint():

    available = await get_checkpoints()

    if not available:
        raise HTTPException(
            status_code=400,
            detail=(
                "No checkpoint model is installed in ComfyUI. "
                "Install a compatible checkpoint first."
            )
        )

    if CHECKPOINT_NAME:

        if CHECKPOINT_NAME not in available:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Configured checkpoint '{CHECKPOINT_NAME}' "
                    "was not found in ComfyUI."
                )
            )

        return CHECKPOINT_NAME

    return available[0]


# ========================================================
# IMAGE DIMENSIONS
# ========================================================

RATIOS = {
    "1:1": (1, 1),
    "16:9": (16, 9),
    "9:16": (9, 16),
    "4:3": (4, 3),
    "3:2": (3, 2),
    "21:9": (21, 9)
}


def calculate_dimensions(
    resolution: int,
    aspect_ratio: str
):

    if aspect_ratio not in RATIOS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported aspect ratio."
        )

    ratio_width, ratio_height = RATIOS[
        aspect_ratio
    ]

    # Resolution represents the approximate
    # longer edge of the generated image.

    if ratio_width >= ratio_height:

        width = resolution

        height = round(
            resolution * ratio_height / ratio_width
        )

    else:

        height = resolution

        width = round(
            resolution * ratio_width / ratio_height
        )

    # ComfyUI latent dimensions should
    # be multiples of eight.

    width = max(
        64,
        round(width / 8) * 8
    )

    height = max(
        64,
        round(height / 8) * 8
    )

    return width, height


# ========================================================
# STYLE PROMPT ENHANCEMENT
# ========================================================

STYLE_PRESETS = {
    "Digital Art": "high quality digital artwork",
    "Anime": "anime illustration, detailed anime art",
    "Photorealistic": "photorealistic, realistic details",
    "3D Render": "high quality 3D render",
    "Oil Painting": "traditional oil painting",
    "Watercolor": "watercolor painting",
    "Cyberpunk": "cyberpunk aesthetic, futuristic neon",
    "Fantasy": "fantasy concept artwork",
    "Minimalist": "minimalist artistic composition",
    "Concept Art": "professional concept art",
    "Pixel Art": "pixel art illustration",
    "Comic Book": "comic book illustration"
}

LIGHTING_PRESETS = {
    "Cinematic": "cinematic lighting",
    "Natural": "natural lighting",
    "Studio": "professional studio lighting",
    "Golden Hour": "warm golden hour lighting",
    "Dramatic": "dramatic lighting",
    "Neon": "neon lighting",
    "Soft Lighting": "soft diffused lighting"
}


def enhance_prompt(request: ImageGenerationRequest):

    parts = [
        request.prompt.strip(),
        STYLE_PRESETS.get(
            request.style,
            request.style
        ),
        LIGHTING_PRESETS.get(
            request.lighting,
            request.lighting
        ),
        f"{request.color} color palette"
    ]

    if request.quality == "High":
        parts.append(
            "high detail, well composed"
        )

    elif request.quality == "Ultra":
        parts.append(
            "high detail, intricate composition, "
            "professional quality"
        )

    return ", ".join(
        part for part in parts if part
    )


# ========================================================
# COMFYUI WORKFLOW
# ========================================================

async def build_workflow(
    request: ImageGenerationRequest
):

    checkpoint = await select_checkpoint()

    width, height = calculate_dimensions(
        request.resolution,
        request.aspect_ratio
    )

    seed = (
        request.seed
        if request.seed is not None
        else int.from_bytes(
            os.urandom(4),
            "big"
        )
    )

    prompt = enhance_prompt(request)

    workflow = {

        # MODEL LOADER
        "1": {
            "class_type": "CheckpointLoaderSimple",
            "inputs": {
                "ckpt_name": checkpoint
            }
        },

        # POSITIVE PROMPT
        "2": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": prompt,
                "clip": ["1", 1]
            }
        },

        # NEGATIVE PROMPT
        "3": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": request.negative_prompt,
                "clip": ["1", 1]
            }
        },

        # LATENT IMAGE
        "4": {
            "class_type": "EmptyLatentImage",
            "inputs": {
                "width": width,
                "height": height,
                "batch_size": 1
            }
        },

        # SAMPLER
        "5": {
            "class_type": "KSampler",
            "inputs": {
                "seed": seed,
                "steps": request.steps,
                "cfg": request.cfg,
                "sampler_name": "euler",
                "scheduler": "normal",
                "denoise": 1.0,
                "model": ["1", 0],
                "positive": ["2", 0],
                "negative": ["3", 0],
                "latent_image": ["4", 0]
            }
        },

        # DECODE
        "6": {
            "class_type": "VAEDecode",
            "inputs": {
                "samples": ["5", 0],
                "vae": ["1", 2]
            }
        },

        # SAVE IMAGE
        "7": {
            "class_type": "SaveImage",
            "inputs": {
                "filename_prefix": "MOTIONVERSE_AI",
                "images": ["6", 0]
            }
        }
    }

    return workflow, {
        "checkpoint": checkpoint,
        "width": width,
        "height": height,
        "seed": seed,
        "steps": request.steps
    }


# ========================================================
# ROOT
# ========================================================

@app.get("/")
async def root():

    return {
        "application": APP_NAME,
        "department": "AI GENERATION",
        "version": APP_VERSION,
        "status": "online",
        "engine": "ComfyUI",
        "documentation": "/docs"
    }


# ========================================================
# HEALTH CHECK
# ========================================================

@app.get("/api/health")
async def health():

    try:

        response = await comfy_request(
            "GET",
            "/system_stats"
        )

        return {
            "server": "online",
            "engine": "connected",
            "comfyui": response.json()
        }

    except HTTPException as error:

        return {
            "server": "online",
            "engine": "offline",
            "message": error.detail
        }


# ========================================================
# CHECKPOINT LIST
# ========================================================

@app.get("/api/checkpoints")
async def checkpoints():

    available = await get_checkpoints()

    return {
        "count": len(available),
        "checkpoints": available
    }


# ========================================================
# GENERATE IMAGE
# ========================================================

@app.post("/api/generate")
async def generate_image(
    request: ImageGenerationRequest
):

    logger.info(
        "New image request: %s",
        request.prompt[:100]
    )

    workflow, metadata = await build_workflow(
        request
    )

    response = await comfy_request(
        "POST",
        "/prompt",
        json={
            "prompt": workflow,
            "client_id": "motionverse-ai"
        }
    )

    result = response.json()

    prompt_id = result.get("prompt_id")

    if not prompt_id:
        raise HTTPException(
            status_code=502,
            detail="ComfyUI did not return a generation ID."
        )

    logger.info(
        "Generation queued: %s",
        prompt_id
    )

    return {
        "success": True,
        "message": "Image generation queued successfully.",
        "prompt_id": prompt_id,
        "metadata": metadata
    }


# ========================================================
# GENERATION STATUS
# ========================================================

@app.get("/api/status/{prompt_id}")
async def generation_status(
    prompt_id: str
):

    if not prompt_id or len(prompt_id) > 128:
        raise HTTPException(
            status_code=400,
            detail="Invalid generation ID."
        )

    response = await comfy_request(
        "GET",
        f"/history/{prompt_id}"
    )

    history = response.json()

    if prompt_id not in history:

        return {
            "prompt_id": prompt_id,
            "status": "processing",
            "completed": False,
            "images": []
        }

    record = history[prompt_id]

    outputs = record.get("outputs", {})

    images = []

    for node_output in outputs.values():

        for item in node_output.get("images", []):

            filename = item.get("filename")
            subfolder = item.get("subfolder", "")
            image_type = item.get("type", "output")

            if not filename:
                continue

            query = urlencode({
                "filename": filename,
                "subfolder": subfolder,
                "type": image_type
            })

            images.append({
                "filename": filename,
                "url": f"/api/image?{query}"
            })

    return {
        "prompt_id": prompt_id,
        "status": "completed" if images else "finished",
        "completed": True,
        "images": images
    }


# ========================================================
# RETRIEVE GENERATED IMAGE
# ========================================================

@app.get("/api/image")
async def retrieve_image(
    filename: str = Query(..., min_length=1, max_length=255),
    subfolder: str = Query(default="", max_length=255),
    image_type: str = Query(default="output", alias="type")
):

    if (
        "/" in filename
        or "\\" in filename
        or ".." in filename
        or "/" in subfolder
        or "\\" in subfolder
        or ".." in subfolder
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid image path."
        )

    if image_type not in {
        "output",
        "temp",
        "input"
    }:
        raise HTTPException(
            status_code=400,
            detail="Invalid image type."
        )

    response = await comfy_request(
        "GET",
        "/view",
        params={
            "filename": filename,
            "subfolder": subfolder,
            "type": image_type
        }
    )

    media_type = response.headers.get(
        "content-type",
        "image/png"
    )

    return Response(
        content=response.content,
        media_type=media_type
    )


# ========================================================
# SERVER STARTUP
# ========================================================

@app.on_event("startup")
async def startup_event():

    logger.info("=" * 55)
    logger.info("MOTIONVERSE AI BACKEND STARTED")
    logger.info("Version: %s", APP_VERSION)
    logger.info("ComfyUI: %s", COMFYUI_URL)
    logger.info("API Docs: /docs")
    logger.info("=" * 55)


# ========================================================
# RUN DIRECTLY
# ========================================================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "app:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )
