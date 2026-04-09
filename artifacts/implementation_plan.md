# Replace OpenAI with a Free Alternative

Since your OpenAI quota is full, we need to swap out the AI engine. Jarvis's ability to trigger physical actions on your computer (like opening URLs or playing music) relies on **"Function Calling"**, so we must use an alternative AI that also supports this feature.

## Proposed Options

I propose we replace OpenAI with one of the following free alternatives. Because they are compatible with the `openai` NodeJS SDK, we only need to change a few lines of code in `route.ts` rather than rewrite the entire backend!

### Option A: Gemini (Recommended)
Google's Gemini offers a fantastic free tier and recently added OpenAI endpoint compatibility.
- **Cost:** Free
- **Action:** We will update `route.ts` to point to the Gemini URL and swap the model to `gemini-2.5-flash`. You will just need to grab a free API key from [Google AI Studio](https://aistudio.google.com/).

### Option B: Groq (Best for Speed)
Groq uses specialized chips that make responses near-instantaneous. It's heavily optimized for voice assistants.
- **Cost:** Free
- **Action:** We will point `route.ts` to Groq's servers and use `llama-3.3-70b-versatile`. You'll need to grab a free key from the [Groq Console](https://console.groq.com/keys).

### Option C: Ollama (100% Local & Private)
Ollama runs an open-source AI entirely on your computer's hardware without needing the internet.
- **Cost:** Free Forever
- **Action:** You must download and install Ollama on your PC. We will point `route.ts` to `http://localhost:11434/v1`. Speed will depend entirely on your PC's graphics card.

## User Action Required

Please let me know which option (A, B, or C) you would like to proceed with! 

If you choose A or B, please generate your free API key, put it inside `.env.local`, and let me know you're ready.
