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
