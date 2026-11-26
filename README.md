# The Birthday Greeting Card • Interactive Keepsake Page Flip

An elegant, realistic interactive digital Keepsake Flipbook / Birthday Greeting Card website built with love, inspired directly by your Figma design.

---

## ✨ Features Implemented

1. **Cover Spread (Edition 2024 / A Special Delivery)**
   - Hardcover book with leather spine, stitched texture, and hanging silk ribbon bookmark.
   - Gold filigree borders, corner brackets, and luxury typography (Playfair Display, Cormorant Garamond, Alex Brush).
   - Interactive **3D Burgundy Wax Seal**: Click to break the wax seal with authentic cracking audio and particle effects, unfolding into Chapter One.

2. **Chapter 2: Memory Flipbook (Childhood to Now)**
   - **Retro Childhood Polaroid** with washi tape stickers (*"Little Katie • July '95"*).
   - **Contemporary Photo Card** with golden accents (*"Hannah Today • 24 Years"*).
   - **Interactive "Then & Now" Comparison Slider**: Smooth drag slider transitioning between childhood and the present.
   - **Keepsake Filmstrip Highlights**: Clickable film strip frames for *First Roadtrip*, *Seaside Sunset*, and *Midnight Wish* with rich story popups.
   - **Easy Photo Swapping**: Hover over any photo and click **"📷 Change Photo"** to load your girlfriend's actual photos directly from your computer!

3. **Chapter 3: Secrets & Lucky Scratch-Off Cards**
   - **Handwritten Mini Keepsake Envelopes**:
     - *Envelope № 01 (For Low Days)*: Break seal to open a touching, comforting love letter.
     - *Envelope № 02 (Giggle Therapy)*: Open to read playful inside jokes and memories.
   - **Interactive Golden Shimmer Scratch-Offs**:
     - Card 1: Golden Shimmer Foil with real-time canvas scratching revealing a Candlelit Dinner & Unlimited Dessert date voucher!
     - Card 2: Rose Pink Shimmer Foil canvas revealing a Cozy Weekend Roadtrip & Cabin Retreat getaway ticket!
     - Includes live progress tracker (*"✨ X% FOIL SCRATCHED"*) and confetti reward upon completion.

4. **Chapter 4: Make a Wish & Blow Out the Candles**
   - **Heartfelt Love Letter** inscribed in gold with custom partner initial monogram badge (`M`).
   - **3-Tiered Pastel Birthday Cake** with glowing, animated candlelight flames.
   - **Interactive Candle Ritual**:
     - 🎤 **Microphone Detection**: Blow softly into your microphone to extinguish the candles with realistic flickering!
     - 💨 **Tap Breeze Fallback**: One-tap alternative to blow out the flames.
     - 🕯️ **Relight Button**: Relight the candles whenever you want to wish again.
     - 🎊 **Full-screen Confetti Explosion** and celebratory star fanfare!
   - **Built-in Romantic Melody Player**: Soft synthesized acoustic guitar chords and harp notes created with the Web Audio API (works completely offline, no external audio files required).

5. **Personalization Settings Panel**
   - Click the **⚙️ Personalize** button in the top navigation bar to change her name, nickname, age, birth year, date, your monogram initial, and custom scratch-off prizes at any time.

---

## 🚀 How to Run Locally

You can open `index.html` directly in any web browser, or start a lightweight local web server:

```bash
cd /Users/kunal/.gemini/antigravity/scratch/birthday-card-hannah
python3 -m http.server 3000
```

Then visit:
`http://localhost:3000`

---

## 🌐 Free 1-Click Deployment (To send her the link)

To share the live link with your girlfriend:
1. **GitHub Pages**: Push this directory to a GitHub repository and turn on GitHub Pages in repository settings.
2. **Netlify / Vercel**: Simply drag and drop the `birthday-card-hannah` folder into [Netlify Drop](https://app.netlify.com/drop) or deploy via Vercel for an instant live URL!
