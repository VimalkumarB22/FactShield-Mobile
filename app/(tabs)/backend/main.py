from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import ollama
from PIL import Image
import io
import base64
import cv2
import numpy as np
from typing import Dict, List
import json
import os
import tempfile

app = FastAPI(title="FactShield AI Content Analyzer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "FactShield AI Content Analysis API"}

@app.post("/analyze-image")
async def analyze_image(file: UploadFile = File(...)):
    try:
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        image_data = await file.read()
        analysis_result = await comprehensive_image_analysis(image_data)
        
        return JSONResponse(content=analysis_result)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis failed: {str(e)}")

@app.post("/analyze-video")
async def analyze_video(file: UploadFile = File(...)):
    try:
        if not file.content_type.startswith('video/'):
            raise HTTPException(status_code=400, detail="File must be a video")
        
        video_data = await file.read()
        
        with tempfile.NamedTemporaryFile(delete=False, suffix='.mp4') as f:
            f.write(video_data)
            temp_video_path = f.name
        
        analysis_result = await comprehensive_video_analysis(temp_video_path)
        
        os.unlink(temp_video_path)
        
        return JSONResponse(content=analysis_result)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Video analysis failed: {str(e)}")

async def comprehensive_image_analysis(image_data: bytes):
    try:
        image = Image.open(io.BytesIO(image_data))
        
        results = {
            "content_type": "image",
            "final_verdict": "UNKNOWN",
            "confidence": 0,
            "detailed_reasons": [],
            "analysis_breakdown": {},
            "risk_level": "LOW",
            "specific_findings": {}
        }
        
        ai_analysis = await detect_ai_content(image_data, image)
        results["analysis_breakdown"]["ai_detection"] = ai_analysis
        
        filter_analysis = detect_filters(image)
        results["analysis_breakdown"]["filter_detection"] = filter_analysis
        
        natural_analysis = analyze_natural_characteristics(image)
        results["analysis_breakdown"]["natural_analysis"] = natural_analysis
        
        erasure_analysis = await detect_ai_erasure(image_data, image)
        results["analysis_breakdown"]["erasure_detection"] = erasure_analysis
        
        animation_analysis = await detect_animated_characters(image_data, image)
        results["analysis_breakdown"]["animation_detection"] = animation_analysis
        
        final_result = determine_enhanced_verdict(
            ai_analysis, filter_analysis, natural_analysis, 
            erasure_analysis, animation_analysis
        )
        results.update(final_result)
        
        return results
        
    except Exception as e:
        return {"error": f"Image analysis failed: {str(e)}"}

async def comprehensive_video_analysis(video_path: str):
    try:
        cap = cv2.VideoCapture(video_path)
        frame_analyses = []
        
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS)
        duration = total_frames / fps if fps > 0 else 0
        
        frame_interval = max(1, int(fps * 2))
        max_frames = min(10, total_frames)
        
        frame_count = 0
        analyzed_count = 0
        
        while cap.isOpened() and analyzed_count < max_frames:
            ret, frame = cap.read()
            if not ret:
                break
                
            if frame_count % frame_interval == 0:
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                frame_pil = Image.fromarray(frame_rgb)
                
                img_byte_arr = io.BytesIO()
                frame_pil.save(img_byte_arr, format='JPEG')
                img_byte_arr = img_byte_arr.getvalue()
                
                frame_analysis = await comprehensive_image_analysis(img_byte_arr)
                frame_analysis["frame_number"] = frame_count
                frame_analysis["timestamp"] = round(frame_count / fps, 1)
                frame_analyses.append(frame_analysis)
                analyzed_count += 1
            
            frame_count += 1
        
        cap.release()
        
        return aggregate_enhanced_video_analysis(frame_analyses, total_frames, fps, duration)
        
    except Exception as e:
        return {"error": f"Video analysis failed: {str(e)}"}

def aggregate_enhanced_video_analysis(frame_analyses: List[Dict], total_frames: int, fps: float, duration: float):
    if not frame_analyses:
        return {"error": "No frames could be analyzed"}
    
    detection_stats = {
        "ai_generated_frames": 0,
        "filtered_frames": 0,
        "edited_frames": 0,
        "animated_frames": 0,
        "natural_frames": 0
    }
    
    all_detailed_reasons = []
    
    for frame in frame_analyses:
        verdict = frame.get("final_verdict", "UNKNOWN")
        
        if "AI_GENERATED" in verdict:
            detection_stats["ai_generated_frames"] += 1
        elif "FILTERED" in verdict:
            detection_stats["filtered_frames"] += 1
        elif "AI_EDITED" in verdict:
            detection_stats["edited_frames"] += 1
        elif "ANIMATED" in verdict:
            detection_stats["animated_frames"] += 1
        elif "NATURAL" in verdict:
            detection_stats["natural_frames"] += 1
        
        if frame.get("detailed_reasons"):
            all_detailed_reasons.extend(frame["detailed_reasons"])
    
    total_analyzed = len(frame_analyses)
    
    stats_percentages = {
        "ai_percentage": (detection_stats["ai_generated_frames"] / total_analyzed) * 100,
        "filtered_percentage": (detection_stats["filtered_frames"] / total_analyzed) * 100,
        "edited_percentage": (detection_stats["edited_frames"] / total_analyzed) * 100,
        "animated_percentage": (detection_stats["animated_frames"] / total_analyzed) * 100,
        "natural_percentage": (detection_stats["natural_frames"] / total_analyzed) * 100
    }
    
    if stats_percentages["ai_percentage"] > 60:
        final_verdict = "AI_GENERATED_VIDEO"
        confidence = stats_percentages["ai_percentage"]
        risk_level = "HIGH"
    elif stats_percentages["edited_percentage"] > 50:
        final_verdict = "AI_EDITED_VIDEO"
        confidence = stats_percentages["edited_percentage"]
        risk_level = "HIGH"
    elif stats_percentages["animated_percentage"] > 50:
        final_verdict = "ANIMATED_FILTER_VIDEO"
        confidence = stats_percentages["animated_percentage"]
        risk_level = "MEDIUM"
    elif stats_percentages["filtered_percentage"] > 50:
        final_verdict = "FILTERED_VIDEO"
        confidence = stats_percentages["filtered_percentage"]
        risk_level = "MEDIUM"
    elif stats_percentages["natural_percentage"] > 70:
        final_verdict = "NATURAL_VIDEO"
        confidence = stats_percentages["natural_percentage"]
        risk_level = "LOW"
    else:
        final_verdict = "MIXED_CONTENT_VIDEO"
        confidence = max(stats_percentages.values())
        risk_level = "MEDIUM"
    
    unique_reasons = list(set(all_detailed_reasons))[:10]
    
    return {
        "content_type": "video",
        "final_verdict": final_verdict,
        "confidence": round(confidence, 1),
        "detailed_reasons": unique_reasons,
        "risk_level": risk_level,
        "specific_findings": {
            "main_finding": f"Video analyzed: {total_analyzed} frames from {duration:.1f}s duration",
            "content_breakdown": stats_percentages
        },
        "video_metadata": {
            "total_frames": total_frames,
            "analyzed_frames": total_analyzed,
            "fps": round(fps, 1),
            "duration": round(duration, 1),
            "detection_statistics": {
                "ai_frames": f"{detection_stats['ai_generated_frames']} ({stats_percentages['ai_percentage']:.1f}%)",
                "filtered_frames": f"{detection_stats['filtered_frames']} ({stats_percentages['filtered_percentage']:.1f}%)",
                "edited_frames": f"{detection_stats['edited_frames']} ({stats_percentages['edited_percentage']:.1f}%)",
                "animated_frames": f"{detection_stats['animated_frames']} ({stats_percentages['animated_percentage']:.1f}%)",
                "natural_frames": f"{detection_stats['natural_frames']} ({stats_percentages['natural_percentage']:.1f}%)"
            }
        },
        "frame_analyses": frame_analyses
    }

async def detect_ai_content(image_data: bytes, image: Image.Image):
    image_base64 = base64.b64encode(image_data).decode('utf-8')
    
    ai_detection_prompt = """
    Analyze this image for AI generation signs:
    - Unnatural symmetry or perfect repetitions
    - Floating objects or impossible physics
    - Textured artifacts in backgrounds
    - Inconsistent lighting/shadow directions
    - Too perfect skin without pores
    - Nonsensical text or object arrangements
    - Unnatural hair strands
    - Inconsistent reflections
    - Background elements that don't make logical sense

    RESPONSE FORMAT:
    {
        "is_ai_generated": true/false,
        "confidence": 0-100,
        "ai_indicators_found": ["specific", "elements", "found"],
        "natural_indicators_found": ["specific", "elements", "found"],
        "key_observations": "Detailed description"
    }
    """
    
    try:
        response = ollama.chat(
            model='llava',
            messages=[{
                'role': 'user',
                'content': ai_detection_prompt,
                'images': [image_base64]
            }]
        )
        return parse_ai_response(response['message']['content'])
    except Exception as e:
        return {"error": f"AI analysis failed: {str(e)}"}

async def detect_ai_erasure(image_data: bytes, image: Image.Image):
    image_base64 = base64.b64encode(image_data).decode('utf-8')
    
    erasure_prompt = """
    Analyze this image for AI editing or erasure:
    - Inconsistent textures where objects might have been removed
    - Blurry patches that don't match surrounding areas
    - Objects that seem artificially added or removed
    - Background elements that don't align properly
    - Unnatural blending around edges of objects
    - Missing shadows where objects should cast them

    RESPONSE FORMAT:
    {
        "has_ai_editing": true/false,
        "editing_confidence": 0-100,
        "potential_erased_elements": ["people", "objects", "text", "background"],
        "editing_indicators": ["specific editing signs found"]
    }
    """
    
    try:
        response = ollama.chat(
            model='llava',
            messages=[{
                'role': 'user',
                'content': erasure_prompt,
                'images': [image_base64]
            }]
        )
        return parse_erasure_response(response['message']['content'])
    except Exception as e:
        return {"error": f"Erasure detection failed: {str(e)}"}

async def detect_animated_characters(image_data: bytes, image: Image.Image):
    image_base64 = base64.b64encode(image_data).decode('utf-8')
    
    animation_prompt = """
    Analyze this image for:
    - Cartoon-style characters in real environments
    - Characters with unrealistic proportions
    - Anime/manga style characters
    - 3D rendered characters in real scenes
    - Objects floating without support
    - People/objects defying gravity
    - Unnatural flying or levitation
    - Animated animal ears/noses
    - Floating hearts/stars/effects

    RESPONSE FORMAT:
    {
        "has_animated_elements": true/false,
        "has_impossible_physics": true/false,
        "animation_confidence": 0-100,
        "detected_animations": ["animal_ears", "floating_objects", "cartoon_characters"],
        "impossible_elements": ["floating_objects", "unnatural_flying"]
    }
    """
    
    try:
        response = ollama.chat(
            model='llava',
            messages=[{
                'role': 'user',
                'content': animation_prompt,
                'images': [image_base64]
            }]
        )
        return parse_animation_response(response['message']['content'])
    except Exception as e:
        return {"error": f"Animation detection failed: {str(e)}"}

def detect_filters(image: Image.Image):
    try:
        img_array = np.array(image)
        filter_indicators = []
        confidence = 0
        
        characteristics = analyze_image_characteristics(img_array)
        
        if characteristics.get("saturation", 0) > 1.3:
            filter_indicators.append("High saturation typical of Instagram filters")
            confidence += 25
            
        if characteristics.get("contrast", 0) > 1.4:
            filter_indicators.append("High contrast suggesting filter application")
            confidence += 20
            
        if characteristics.get("smoothness", 0) > 0.8:
            filter_indicators.append("Unnaturally smooth skin/texture (beauty filter)")
            confidence += 30
            
        return {
            "has_filters": len(filter_indicators) > 0,
            "filter_confidence": min(confidence, 100),
            "filter_types_detected": filter_indicators,
            "filter_reasons": filter_indicators
        }
        
    except Exception as e:
        return {"error": f"Filter detection failed: {str(e)}"}

def analyze_natural_characteristics(image: Image.Image):
    try:
        img_array = np.array(image)
        natural_indicators = []
        confidence = 0
        
        characteristics = analyze_image_characteristics(img_array)
        
        if 0.4 < characteristics.get("noise_level", 0) < 0.8:
            natural_indicators.append("Natural noise pattern present")
            confidence += 20
            
        if characteristics.get("edge_variation", 0) > 0.3:
            natural_indicators.append("Varied edge patterns typical of real photos")
            confidence += 25
            
        if not characteristics.get("has_artifacts", True):
            natural_indicators.append("No visible AI generation artifacts")
            confidence += 20
            
        return {
            "is_likely_natural": confidence > 50,
            "natural_confidence": confidence,
            "natural_indicators": natural_indicators
        }
        
    except Exception as e:
        return {"error": f"Natural analysis failed: {str(e)}"}

def analyze_image_characteristics(img_array):
    if len(img_array.shape) == 3:
        gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
    else:
        gray = img_array
    
    return {
        "brightness": np.mean(gray) / 255.0,
        "contrast": np.std(gray) / 128.0,
        "saturation": calculate_saturation(img_array) if len(img_array.shape) == 3 else 0,
        "noise_level": np.std(cv2.Laplacian(gray, cv2.CV_64F)),
        "smoothness": 1.0 - (np.std(gray) / 128.0),
        "edge_variation": calculate_edge_variation(gray),
        "has_artifacts": detect_artifacts(gray)
    }

def calculate_saturation(img_array):
    if len(img_array.shape) == 3:
        hsv = cv2.cvtColor(img_array, cv2.COLOR_RGB2HSV)
        return np.mean(hsv[:,:,1]) / 255.0
    return 0

def calculate_edge_variation(gray):
    edges = cv2.Canny(gray, 50, 150)
    return np.std(edges) / np.mean(edges) if np.mean(edges) > 0 else 0

def detect_artifacts(gray):
    laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
    return laplacian_var < 100 or laplacian_var > 10000

def determine_enhanced_verdict(ai_analysis, filter_analysis, natural_analysis, erasure_analysis, animation_analysis):
    verdict = "NATURAL"
    confidence = 0
    detailed_reasons = []
    risk_level = "LOW"
    specific_findings = {}
    
    if ai_analysis.get("is_ai_generated"):
        ai_conf = ai_analysis.get("confidence", 0)
        if ai_conf > 70:
            verdict = "AI_GENERATED"
            confidence = ai_conf
            detailed_reasons.extend(ai_analysis.get("ai_indicators_found", []))
            risk_level = "HIGH"
            specific_findings["ai_generation"] = "AI-generated content detected"
    
    if filter_analysis.get("has_filters"):
        filter_conf = filter_analysis.get("filter_confidence", 0)
        if filter_conf > 50:
            if verdict == "NATURAL":
                verdict = "FILTERED_NATURAL"
            detailed_reasons.extend(filter_analysis.get("filter_reasons", []))
            risk_level = "MEDIUM"
            specific_findings["filters"] = "Social media filters applied"
    
    if erasure_analysis.get("has_ai_editing"):
        edit_conf = erasure_analysis.get("editing_confidence", 0)
        if edit_conf > 60:
            verdict = "AI_EDITED"
            confidence = max(confidence, edit_conf)
            detailed_reasons.extend(erasure_analysis.get("editing_indicators", []))
            risk_level = "HIGH"
            specific_findings["ai_editing"] = "AI editing detected"
    
    if animation_analysis.get("has_animated_elements") or animation_analysis.get("has_impossible_physics"):
        anim_conf = animation_analysis.get("animation_confidence", 0)
        if anim_conf > 60:
            verdict = "ANIMATED_FILTERS"
            confidence = max(confidence, anim_conf)
            risk_level = "MEDIUM"
            specific_findings["animations"] = "Animated elements detected"
    
    if natural_analysis.get("is_likely_natural") and verdict == "NATURAL":
        confidence = max(confidence, natural_analysis.get("natural_confidence", 0))
        detailed_reasons.extend(natural_analysis.get("natural_indicators", []))
    
    if confidence < 40 and verdict == "NATURAL":
        confidence = 60
        detailed_reasons.append("No strong manipulation indicators detected")
    
    return {
        "final_verdict": verdict,
        "confidence": confidence,
        "detailed_reasons": detailed_reasons[:8],
        "risk_level": risk_level,
        "specific_findings": specific_findings
    }

def parse_ai_response(response_text: str):
    try:
        if "{" in response_text and "}" in response_text:
            json_str = response_text[response_text.find("{"):response_text.rfind("}")+1]
            return json.loads(json_str)
    except:
        pass
    
    text_lower = response_text.lower()
    is_ai = any(word in text_lower for word in ["ai", "generated", "artificial"])
    confidence = 50
    
    return {
        "is_ai_generated": is_ai,
        "confidence": confidence,
        "ai_indicators_found": ["AI patterns detected"],
        "natural_indicators_found": ["Mixed characteristics"],
        "key_observations": response_text[:300]
    }

def parse_erasure_response(response_text: str):
    try:
        if "{" in response_text and "}" in response_text:
            json_str = response_text[response_text.find("{"):response_text.rfind("}")+1]
            return json.loads(json_str)
    except:
        pass
    
    text_lower = response_text.lower()
    has_editing = any(word in text_lower for word in ["erase", "edit", "remove", "blur"])
    
    return {
        "has_ai_editing": has_editing,
        "editing_confidence": 50 if has_editing else 20,
        "potential_erased_elements": ["Content may have been edited"],
        "editing_indicators": ["Potential editing detected"]
    }

def parse_animation_response(response_text: str):
    try:
        if "{" in response_text and "}" in response_text:
            json_str = response_text[response_text.find("{"):response_text.rfind("}")+1]
            return json.loads(json_str)
    except:
        pass
    
    text_lower = response_text.lower()
    has_animation = any(word in text_lower for word in ["cartoon", "anime", "animated"])
    has_impossible = any(word in text_lower for word in ["float", "flying", "gravity"])
    
    return {
        "has_animated_elements": has_animation,
        "has_impossible_physics": has_impossible,
        "animation_confidence": 60 if has_animation or has_impossible else 20,
        "detected_animations": ["Potential animated elements"],
        "impossible_elements": ["Potential physics violations"]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)