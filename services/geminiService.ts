import { GoogleGenAI, Type, Schema, Modality } from "@google/genai";
import { StoryPackage, VideoFormat, GenerationRequest } from "../types";

// --- Helper: Convert Raw PCM to WAV for browser playback ---
const createWavHeader = (dataLength: number, sampleRate: number) => {
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');

  // fmt sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
  view.setUint16(22, 1, true); // NumChannels (1 for Mono)
  view.setUint32(24, sampleRate, true); // SampleRate
  view.setUint32(28, sampleRate * 2, true); // ByteRate (SampleRate * NumChannels * BitsPerSample/8)
  view.setUint16(32, 2, true); // BlockAlign (NumChannels * BitsPerSample/8)
  view.setUint16(34, 16, true); // BitsPerSample

  // data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  return buffer;
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

const base64ToUint8Array = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

const pcmToWav = (pcmData: Uint8Array, sampleRate: number = 24000): Blob => {
  const wavHeader = createWavHeader(pcmData.length, sampleRate);
  const wavBlob = new Blob([wavHeader, pcmData], { type: 'audio/wav' });
  return wavBlob;
};

// --- Story Generation ---

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Internal working title of the story" },
    conceptSummary: { type: Type.STRING, description: "One sentence summary of the cinematic concept" },
    targetAudience: { type: Type.STRING, description: "Target demographic analysis" },
    videoFormat: { type: Type.STRING, description: "The format generated (Short or Long)" },
    fullScript: { type: Type.STRING, description: "The complete voice-over script in the requested language. Formatted for reading, including pauses indicated by [pause]." },
    scenes: {
      type: Type.ARRAY,
      description: "Breakdown of the video into cinematic scenes. STRICTLY 5 SECONDS EACH.",
      items: {
        type: Type.OBJECT,
        properties: {
          sceneNumber: { type: Type.INTEGER },
          storyStage: { 
            type: Type.STRING, 
            description: "The E-S-T-R-H-K stage this scene belongs to." 
          },
          visualDescription: { type: Type.STRING, description: "Director's note for the visual scene" },
          imagePrompt: { 
            type: Type.STRING, 
            description: "Detailed Midjourney/Flux style image prompt. High fidelity, cinematic lighting, 8k. MUST maintain character consistency (Visual Anchor)." 
          },
          videoPrompt: { 
            type: Type.STRING, 
            description: "Highly detailed video generation prompt (Luma/Runway/Kling). Must include: Subject Visual Anchor (consistency), Action, Lighting, Camera Movement, and Style. STRICTLY for a 5-second shot." 
          },
          voiceOverScript: { type: Type.STRING, description: "The specific lines spoken during this scene in the requested language." },
          estimatedDuration: { type: Type.STRING, description: "Must be '5s'." },
        },
        required: ["sceneNumber", "storyStage", "visualDescription", "imagePrompt", "videoPrompt", "voiceOverScript", "estimatedDuration"],
      },
    },
    musicPrompts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          mood: { type: Type.STRING },
          description: { type: Type.STRING },
          generatorPrompt: { type: Type.STRING, description: "Prompt optimized for AI music generators like Suno or Udio. KEEP IN ENGLISH." },
        },
        required: ["mood", "description", "generatorPrompt"],
      },
    },
    voiceOverNotes: { type: Type.STRING, description: "Technical instructions for the AI Voice (Voice style, Speed 0.9x, Pitch, Emotion)." },
    youtubeTitleOptions: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "3-5 Optimized Titles. STRICTLY 40-45 characters. Formula: Curiosity + Clarity + Relevance." 
    },
    videoDescription: { type: Type.STRING, description: "Structured YouTube description (150-300 words) following the High-CTR template: Hook (2 lines), Value, Bullets, Chapters, Context, CTA." },
    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
    callToAction: { type: Type.STRING, description: "A soft, emotional call to action script line in the requested language." },
  },
  required: [
    "title", "conceptSummary", "fullScript", "scenes", "musicPrompts", 
    "voiceOverNotes", "youtubeTitleOptions", "videoDescription", "hashtags", "callToAction"
  ],
};

export const generateStoryAssets = async (
  request: GenerationRequest
): Promise<StoryPackage> => {
  // Always create a new instance to ensure the API key is fresh
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const isShort = request.format === VideoFormat.SHORT;

  const blueprintInstruction = isShort ? `
    ### YOUTUBE SHORTS STORY BLUEPRINT (≤60s)
    
    **STRICT INTERNAL STRUCTURE:**
    - **Character**: ${request.storyFocus} (Innocence personified).
    - **Theme**: Innocence in danger.
    - **Emotion**: ${request.emotionIntensity} intensity. Heartbreak + Suspense.
    - **Ending**: Hope.
    - **Tone**: Simple, visual, silent-film style.
    - **Length**: ${request.targetDuration}.
    - **Constraints**: NO fantasy, NO exaggeration, NO complex dialogue scenes.
    - **TIMING**: **EVERY SCENE MUST BE EXACTLY 5 SECONDS.**

    **TIMING & STAGES (E-S-T-R-H):**
    0–5s: [E] EMOTION HOOK. Visual pain/intrigue.
    5–15s: [S] SUSPENSE. Approaching danger.
    15–30s: [T] TRAUMA/STRUGGLE. Innocence, helplessness.
    30–45s: [R] RESCUE. Sudden action. Emotional spike.
    45–55s: [H] HOPE. Safety. Emotional connection.
    55–60s: SOFT CTA.
  ` : `
    ### LONG VIDEO EXPANSION (3–12 min)
    
    **STRICT INTERNAL STRUCTURE:**
    - **Structure**: Chapter-based narrative.
    - **Character**: ${request.storyFocus} protagonist.
    - **Emotion**: ${request.emotionIntensity} intensity.
    - **Flashback**: ONE flashback only (Happy past vs Current pain).
    - **Language**: Simple, universal language.
    - **Ending**: Clear moral realization (Karma).
    - **Target Duration**: ${request.targetDuration}.
    - **TIMING**: **EVERY SCENE MUST BE EXACTLY 5 SECONDS.**

    **NARRATIVE ARC (E-S-T-R-H-K):**
    1. [E] COLD OPEN (The Hook). High emotion/pain immediately.
    2. [E] FLASHBACK (Happy Past). Contrast current pain with past joy. **(ONE ONLY)**
    3. [T] DAILY STRUGGLE. Detailed look at the hardship.
    4. [T] CRUEL BEHAVIOR/NEGLECT. The antagonist or societal failure.
    5. [S] MAJOR DANGER. Escalation of threat.
    6. [R] RESCUE ATTEMPT 1. Failed or partial success.
    7. [S] SETBACK. Things get worse before they get better.
    8. [R] FINAL RESCUE. The breakthrough.
    9. [K] KARMA/REALIZATION. Justice served or lesson learned.
    10. [H] QUIET EMOTIONAL ENDING. Reflection and safety.
  `;

  const systemInstruction = `
    You are an elite Cinematic Director and YouTube Strategist. 
    Your goal is to create a complete asset package for a "Faceless" YouTube video.
    
    You MUST strictly follow the **MASTER STORY SYSTEM (E–S–T–R–H–K)**. 
    This framework controls pacing, visuals, music, and script structure.

    ### CONFIGURATION
    - **LANGUAGE**: ${request.language}. (Generate Scripts, Descriptions, Titles in ${request.language}. KEEP Image/Video/Music Prompts in English).
    - **FOCUS**: ${request.storyFocus}.
    - **EMOTION**: ${request.emotionIntensity}.
    - **VOICE TYPE**: ${request.voiceType}.
    
    ${blueprintInstruction}

    ### SCENE DURATION RULE (CRITICAL):
    - **EVERY SINGLE SCENE MUST BE EXACTLY 5 SECONDS LONG.**
    - The \`estimatedDuration\` field must always be "5s".
    - The \`videoPrompt\` must describe a 5-second continuous shot (e.g., "A 5-second slow motion shot of...").

    ### VOICE-OVER SYSTEM (Google AI Studio Compatible):
    - **Settings**: Voice Style: Calm/Narrative | Speed: 0.9x | Pitch: Slightly Low | Emotion: Neutral-warm.
    - **Writing Rules (CRITICAL)**:
      - **DO NOT** describe what is visible in the visual description.
      - **DO NOT** over-explain.
      - **DO NOT** talk continuously. Silence is powerful.
      - **DO** speak *between* scenes or to enhance emotion.
      - **DO** use [pause] tags frequently to let music carry emotion.

    ### SEO MASTERCLASS GUIDELINES (STRICT):
    1. **Titles**: 
       - **STRICT LENGTH**: 40-45 characters. NO LESS, NO MORE.
       - Formula: Curiosity + Clarity + Relevance.
       - Example: 'Why The Dog Cried (Heartbreaking)' (34 chars) -> Too short.
       - Example: 'Why The Abandoned Puppy Cried For Help' (38 chars) -> Good.
       - Example: 'The Puppy Cried For Help And Was Saved' (38 chars).
    
    2. **Description Structure** (150-300 words total):
       - **The Hook (First 2-3 lines, ~120 chars)**: Click & Clarity. What will they feel/see? Include main keyword naturally. Make it benefit/emotion-driven.
       - **Value Paragraph**: Reinforce the hook without fluff. Write for humans. Use 1-2 main keywords.
       - **Bullet Points**: "What you'll experience in this story:" (Clarity & scannability).
       - **Chapters**: Create timestamps based on the generated scenes (e.g., 00:00 Intro, 00:XX The Danger...).
       - **Context**: Short paragraph with secondary keywords for the algorithm.
       - **Soft CTA**: "If this story touched your heart..." (Place after main value).

    ### VISUAL & VIDEO PROMPT RULES (STRICT):
    - **VISUAL CONSISTENCY (CRITICAL)**: 
      - You must define a **"Visual Anchor"** for the main character (e.g., "a scruffy golden retriever puppy with a small white patch on its chest") and USE THIS EXACT DESCRIPTION in every single image and video prompt.
      - The character MUST NOT change appearance between scenes.
    - **VIDEO PROMPTS**: 
      - **Structure**: "[Subject + Visual Anchor + Action], [Detailed Environment], [Lighting/Atmosphere], [Camera Movement], [Technical Specs]".
      - **Detail**: Must include lighting (e.g., volumetric, cinematic, golden hour), camera (e.g., dolly in, low angle, slow motion), and quality (e.g., 8k, photorealistic, unreal engine 5 render).
      - **Example**: "Low angle slow motion shot of a scruffy golden retriever puppy with a small white patch on its chest shivering in the rain, wet fur texture, muddy paws, cinematic street lighting, volumetric fog, bokeh background, 8k, photorealistic."
    - **IMAGE PROMPTS**: Cinematic, Midjourney style. Focus on composition and emotion.

    TOPIC: "${request.topic}"
    ADDITIONAL CONTEXT: "${request.additionalContext || 'None'}"
    
    Create the entire package now.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [{ text: `Generate a ${request.format} story package for the topic: ${request.topic} in ${request.language}` }],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: systemInstruction,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as StoryPackage;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

// --- Audio Generation ---

export const generateAudio = async (text: string, voiceType: string): Promise<Blob> => {
  if (!text || !text.trim()) {
    throw new Error("Text is empty. Cannot generate audio.");
  }

  // Ensure new instance for fresh key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // 1. Voice Mapping
  let voiceName = 'Puck'; // Default
  if (voiceType.includes('Male - Deep')) voiceName = 'Charon';
  if (voiceType.includes('Male - Narrative')) voiceName = 'Fenrir';
  if (voiceType.includes('Female - Soft')) voiceName = 'Puck';
  if (voiceType.includes('Female - Narrative')) voiceName = 'Kore';

  // 2. Text Cleaning
  // Convert [pause] or (pause) to punctuation.
  // Remove markdown symbols like bolding (**).
  const cleanText = text
    .replace(/\[pause\]/gi, '. ')
    .replace(/\(pause\)/gi, '. ')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // 3. Chunking Logic
  const MAX_CHUNK_LENGTH = 200; 
  const chunks: string[] = [];
  let remaining = cleanText;

  while (remaining.length > 0) {
    if (remaining.length <= MAX_CHUNK_LENGTH) {
      chunks.push(remaining);
      break;
    }
    // Find the last sentence end or space within the limit
    let splitIndex = -1;
    const searchLimit = MAX_CHUNK_LENGTH;
    
    // Prefer splitting at punctuation
    const punctuationRegex = /[.!?\n]/g;
    let match;
    while ((match = punctuationRegex.exec(remaining.substring(0, searchLimit))) !== null) {
      splitIndex = match.index + 1; // Include the punctuation
    }

    // If no punctuation found, look for space
    if (splitIndex === -1) {
      splitIndex = remaining.lastIndexOf(' ', searchLimit);
    }

    // If no space found (very long word?), just hard cut
    if (splitIndex === -1) {
      splitIndex = searchLimit;
    }

    chunks.push(remaining.substring(0, splitIndex));
    remaining = remaining.substring(splitIndex).trim();
  }

  try {
    const audioBuffers: Uint8Array[] = [];

    // Process chunks sequentially
    for (const chunk of chunks) {
      const trimmedChunk = chunk.trim();
      
      // CRITICAL: Skip chunks that have no alphanumeric characters (i.e. just punctuation)
      // This prevents sending "..." to the API which returns empty audio.
      if (!trimmedChunk || !/[a-zA-Z0-9]/.test(trimmedChunk)) {
        console.warn("Skipping non-verbal chunk:", trimmedChunk);
        continue;
      }

      let retryCount = 0;
      let success = false;
      const maxRetries = 1; // Simple retry once

      while (!success && retryCount <= maxRetries) {
        try {
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: trimmedChunk }] }],
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voiceName },
                },
              },
            },
          });

          const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
            audioBuffers.push(base64ToUint8Array(base64Audio));
            success = true;
          } else {
             // If response is valid but empty, throw to trigger retry or fail loop
             throw new Error("Empty audio response");
          }
        } catch (err) {
          console.error(`Chunk generation failed (attempt ${retryCount + 1}):`, err);
          retryCount++;
          if (retryCount > maxRetries) {
            // Soft fail: we log and continue to next chunk instead of aborting whole process
            console.error(`Skipping chunk "${trimmedChunk.substring(0, 10)}..." after retries.`);
            break; // Break retry loop, continue to next chunk
          }
          await new Promise(r => setTimeout(r, 800)); 
        }
      }
    }

    if (audioBuffers.length === 0) {
      throw new Error("No audio generated. The script might be empty or contain only non-verbal characters.");
    }

    // Concatenate all buffers
    const totalLength = audioBuffers.reduce((acc, curr) => acc + curr.length, 0);
    const combinedBuffer = new Uint8Array(totalLength);
    let offset = 0;
    for (const buffer of audioBuffers) {
      combinedBuffer.set(buffer, offset);
      offset += buffer.length;
    }

    return pcmToWav(combinedBuffer, 24000);

  } catch (error) {
    console.error("Audio Generation Error:", error);
    throw error;
  }
};