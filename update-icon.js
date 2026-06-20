const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const workspaceDir = "c:\\Users\\ehtes\\Downloads\\kids-animal-game";
const assetsDir = path.join(workspaceDir, 'assets');
const iconsDir = path.join(workspaceDir, 'icons');

async function updateIcon() {
  try {
    console.log("=== STEP 1: Detecting and normalizing source icon ===");
    let sourceIcon = null;
    let extension = null;

    // Check for JPG, JPEG or PNG formats in assets folder (prioritize JPG/JPEG overrides)
    if (fs.existsSync(path.join(assetsDir, 'icon.jpg'))) {
      sourceIcon = path.join(assetsDir, 'icon.jpg');
      extension = 'jpg';
    } else if (fs.existsSync(path.join(assetsDir, 'icon.jpeg'))) {
      sourceIcon = path.join(assetsDir, 'icon.jpeg');
      extension = 'jpeg';
    } else if (fs.existsSync(path.join(assetsDir, 'icon.png'))) {
      sourceIcon = path.join(assetsDir, 'icon.png');
      extension = 'png';
    }

    if (!sourceIcon) {
      console.error("Error: No source icon found! Please place your icon image inside assets/ folder as icon.png, icon.jpg, or icon.jpeg.");
      process.exit(1);
    }

    const targetPng = path.join(assetsDir, 'icon.png');
    const targetPngOnly = path.join(assetsDir, 'icon-only.png');

    // If the source is JPG/JPEG, convert it to icon.png
    if (extension === 'jpg' || extension === 'jpeg') {
      console.log(`Detected source image: ${path.basename(sourceIcon)}. Converting to PNG...`);
      // We write to a temporary file first, then replace it, to avoid issues if we read/write the same path
      const tempPng = path.join(assetsDir, 'icon_temp.png');
      await sharp(sourceIcon)
        .png()
        .toFile(tempPng);
      
      // Remove original JPG/JPEG
      fs.unlinkSync(sourceIcon);
      // Rename temp PNG to icon.png
      if (fs.existsSync(targetPng)) fs.unlinkSync(targetPng);
      fs.renameSync(tempPng, targetPng);
      console.log("Conversion successful.");
    }

    // Always ensure icon-only.png matches the latest icon.png
    console.log("Synchronizing icon-only.png...");
    if (fs.existsSync(targetPngOnly)) fs.unlinkSync(targetPngOnly);
    await sharp(targetPng)
      .png()
      .toFile(targetPngOnly);

    console.log("=== STEP 2: Generating Android Native launcher assets ===");
    // Run npx capacitor-assets generate --android
    execSync('npx capacitor-assets generate --android', { stdio: 'inherit', cwd: workspaceDir });

    console.log("=== STEP 3: Generating Web/PWA WebP icons ===");
    const sizes = [48, 72, 96, 128, 192, 256, 512];
    for (const size of sizes) {
      const dest = path.join(iconsDir, `icon-${size}.webp`);
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      await sharp(targetPng)
        .resize(size, size)
        .webp()
        .toFile(dest);
      console.log(`Generated icon-${size}.webp`);
    }

    console.log("=== STEP 4: Building Web Bundle ===");
    execSync('npm run build', { stdio: 'inherit', cwd: workspaceDir });

    console.log("=== STEP 5: Syncing changes with Capacitor wrapper ===");
    execSync('npx cap sync', { stdio: 'inherit', cwd: workspaceDir });

    console.log("\n✨ SUCCESS! Game icon updated successfully across all platforms. ✨");
  } catch (err) {
    console.error("\n❌ Error during icon update process:", err);
    process.exit(1);
  }
}

updateIcon();
