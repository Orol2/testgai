<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1W_s0TNstKtfjYsnAUlikjs2PLtmOe22t

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key (copy from [.env.local.example](.env.local.example))
3. Run the app:
   `npm run dev`

## Deploy to AWS Amplify

This app is ready for AWS Amplify deployment.

1. Push your code to a GitHub repository
2. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
3. Connect your GitHub repository
4. Set environment variable in Amplify Console:
   - Key: `GEMINI_API_KEY`
   - Value: Your Gemini API key
5. Deploy! The build configuration is already set up in `amplify.yml`

### Build Settings

The `amplify.yml` file contains the build configuration:
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: Auto-detected from package.json
