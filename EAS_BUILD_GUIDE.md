# EAS Build & Submit Guide for Marketplace AI

This guide walks you through building and submitting your iOS app to the App Store using EAS (Expo Application Services).

## Prerequisites

- Node.js installed on your computer
- Expo account (create at https://expo.dev if needed)
- Apple Developer account (you already have this)
- App Store Connect access

## Step-by-Step Instructions

### Step 1: Install EAS CLI

Run this on your computer:
```bash
npm install -g eas-cli
```

### Step 2: Login to Expo

```bash
eas login
```

Enter your Expo username and password.

### Step 3: Configure EAS for Your Project

Navigate to your project folder and run:
```bash
eas build:configure
```

When prompted:
- Select **iOS** as the platform
- Accept default options for other prompts

This will create an `eas.json` file (already created in this project).

### Step 4: Create Apple Credentials

```bash
eas credentials
```

Follow the prompts to:
1. Select your app (Marketplace AI)
2. Choose iOS
3. Let EAS create/manage your Apple certificates and provisioning profiles

**Important:** EAS will handle all the certificate management for you automatically.

### Step 5: Build Your App

```bash
eas build --platform ios
```

This will:
- Build your app in the cloud (takes 10-15 minutes)
- Create an IPA file
- Show you the build progress

### Step 6: Submit to App Store

After the build completes, run:
```bash
eas submit --platform ios
```

When prompted, enter:
- Your Apple ID email
- Your Apple ID password (or app-specific password if 2FA is enabled)

**OR** build and submit in one command:
```bash
eas build --platform ios --auto-submit
```

This will automatically submit to App Store Connect after building.

## What Happens Next

1. Your build will be uploaded to App Store Connect
2. It will appear in the "Builds" section of your app
3. You can then set it as the build for your version
4. Apple will review it within 24-48 hours

## Troubleshooting

### Build fails with certificate errors
- Run `eas credentials` again and let it create new certificates
- Make sure your Apple Developer account is active

### Submit fails with authentication error
- Use an app-specific password if you have 2FA enabled
- Go to https://appleid.apple.com/account/manage to create one

### Build takes too long
- EAS builds can take 10-30 minutes depending on queue
- You can check status at https://expo.dev/builds

## Next Steps

1. Run: `eas build --platform ios --auto-submit`
2. Wait for the build to complete
3. Check App Store Connect to verify the build was submitted
4. Review and submit for review in App Store Connect

## Support

- EAS Documentation: https://docs.expo.dev/eas/
- Expo Community: https://forums.expo.dev/
