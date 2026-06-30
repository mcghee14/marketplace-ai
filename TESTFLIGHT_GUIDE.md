# TestFlight Build & Upload Guide

This guide walks you through building your app for TestFlight and uploading it to App Store Connect.

## Prerequisites

- Node.js installed on your computer
- Expo account (you already have this)
- Apple Developer account (you already have this)
- Xcode Command Line Tools (Mac only)

## Step-by-Step Instructions

### Step 1: Install EAS CLI (if not already installed)

```bash
npm install -g eas-cli
```

### Step 2: Navigate to Your Project

```bash
cd /path/to/marketplace-ai
```

### Step 3: Build for TestFlight

Run this command to build your app for TestFlight:

```bash
eas build --platform ios --profile preview
```

This will:
- Build your app in the cloud
- Create an IPA file optimized for TestFlight
- Show you the build progress
- Take 10-30 minutes

### Step 4: Upload to TestFlight

After the build completes, you have two options:

**Option A: Automatic Upload (Recommended)**
```bash
eas build --platform ios --profile preview --auto-submit
```

This will automatically upload to TestFlight after building.

**Option B: Manual Upload**
1. Go to App Store Connect
2. Select your app
3. Go to **TestFlight** tab
4. Click **"+"** to add a new build
5. Select the build from the list
6. Click **"Add"**

### Step 5: Test on Your Device

1. Go to App Store Connect → TestFlight
2. Invite yourself as a tester (use your Apple ID)
3. Open the TestFlight app on your device
4. Download and test your app
5. Provide feedback

### Step 6: Submit to App Store

Once testing is complete:
1. Go to App Store Connect
2. Select your app
3. Go to **App Information**
4. Select the TestFlight build
5. Click **"Submit for Review"**

## Troubleshooting

### Build fails
- Make sure you're logged in to Expo: `eas login`
- Check that your Apple Developer account is active
- Verify your project has the correct bundle ID

### Can't upload to TestFlight
- Make sure your Apple ID has the right permissions
- Check that your app is set up in App Store Connect
- Verify your certificate is valid

### TestFlight app not showing build
- Wait 5-10 minutes for the build to process
- Refresh the TestFlight app
- Make sure you're invited as a tester

## Next Steps

1. Run: `eas build --platform ios --profile preview --auto-submit`
2. Wait for the build to complete (10-30 minutes)
3. Check App Store Connect → TestFlight
4. Invite yourself as a tester
5. Download and test on your device
6. Submit to App Store when ready!

## Support

- EAS Documentation: https://docs.expo.dev/eas/
- TestFlight Help: https://developer.apple.com/testflight/
- Expo Community: https://forums.expo.dev/
