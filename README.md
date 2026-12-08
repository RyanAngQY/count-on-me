# Count on Me

Student well-being demo for Youth Impact Hack 2026.

Open **Companion → Load tuned AI** to download the 357 MB model. The model runs in the browser with no chat API, and the scripted demo is available while it loads. The demo uses fictional campus records and support contacts.

The browser model merges Count on Me’s student support LoRA with [Qwen3-0.6B](https://huggingface.co/Qwen/Qwen3-0.6B) and uses 4-bit GGUF weights. It selects a response category. The app supplies the wording and actions. The base model is licensed under Apache 2.0 in `model/LICENSE`. The [Wllama](https://github.com/ngxson/wllama) WebAssembly runtime is version 4.0.0 and distributed under the MIT license in `vendor/LICENCE`.
