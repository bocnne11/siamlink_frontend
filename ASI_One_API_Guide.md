# ASI:One API Basic Guide

This guide provides a basic overview of how to interact with the ASI:One API, focusing on chat completions. You will need an API key to authenticate your requests.

## 1. Obtain Your API Key

Your ASI:One API key is a unique token that authenticates your requests. Keep it secure and never share it publicly.

For example:

```
sk_962c8424fccd4286a9761b974b1300f6bacaaebbd1254993af0832eb6c12b9d0
```

## 2. Store Your API Key (Recommended)

It's best practice to store your API key as an environment variable to avoid hardcoding it directly into your scripts. This can be done using a `.env` file.

### Create a `.env` file:

In the root of your project directory, create a file named `.env` and add your API key:

```dotenv
ASI_ONE_API_KEY="your_api_key_here"
```

Replace `"your_api_key_here"` with your actual API key.

## 3. Make a Chat Completion Request

The primary way to interact with ASI:One for conversational AI is through the chat completions endpoint. Below is an example using `curl`.

### Endpoint:

`https://api.asi1.ai/v1/chat/completions`

### Method:

`POST`

### Headers:

*   `Content-Type: application/json`
*   `Authorization: Bearer $ASI_ONE_API_KEY` (where `$ASI_ONE_API_KEY` is your actual API key)

### Request Body (JSON):

```json
{
    "model": "asi1-mini",
    "messages": [
      {"role": "user", "content": "What is agentic AI?"}
    ]
}
```

*   `model`: Specifies the ASI:One model to use (e.g., `"asi1-mini"`).
*   `messages`: An array of message objects, where each object has a `role` (e.g., `"user"`, `"assistant"`) and `content`.

### Example `curl` Command (assuming `ASI_ONE_API_KEY` is set as an environment variable):

```bash
curl -X POST https://api.asi1.ai/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ASI_ONE_API_KEY" \
  -d '{
    "model": "asi1-mini",
    "messages": [
      {"role": "user", "content": "What is agentic AI?"}
    ]
  }'
```

## 4. Example Script to Test the API

Here's a simple bash script that demonstrates how to make a request, loading the API key from a `.env` file:

```bash
#!/bin/bash

# Source the .env file to load environment variables
if [ -f .env ]; then
  export $(cat .env | xargs)
fi

# Check if ASI_ONE_API_KEY is set
if [ -z "$ASI_ONE_API_KEY" ]; then
  echo "Error: ASI_ONE_API_KEY environment variable not set."
  echo "Please ensure it is defined in your .env file or environment."
  exit 1
fi

# Make the API request
curl -X POST https://api.asi1.ai/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ASI_ONE_API_KEY" \
  -d '{
    "model": "asi1-mini",
    "messages": [
      {"role": "user", "content": "What is agentic AI?"}
    ]
  }'
```

Save this as `test_api.sh` and make it executable (`chmod +x test_api.sh`), then run it with `./test_api.sh`.

## Next Steps

*   Explore different `model` options.
*   Experiment with various `messages` content to guide the AI's responses.
*   Integrate this into your applications using your preferred programming language's HTTP client library.
