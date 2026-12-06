import { formatWeddingDate } from './weddingCommission.js';

/**
 * Video Style Prompt Templates mapped from customer selection styles in cards.webryza.in
 * to the exact Video 1 and Video 2 AI generation prompts.
 */
export const VIDEO_PROMPT_STYLES = [
  {
    key: 'royal_gold',
    formStyleName: 'Royal Gold',
    promptTitle: 'Royal Gold',
    badgeColor: '#ffb300',
    description: 'Royal palace courtyard with golden pillars & chandeliers (10s + 10s continuation)',
    prompts: [
      {
        part: 1,
        title: '1. Royal Gold – Video 1 (10 seconds)',
        build: () => `Create a premium Pixar-style 3D animated South Indian royal wedding invitation video, exactly 10 seconds long.

CHARACTER CONSISTENCY:
Use the exact same bride and groom from the provided master character reference image. Preserve their facial features, skin tones, hairstyles, body proportions, and overall character identity. Do not redesign their faces.

GROOM OUTFIT:
Dress the groom in a luxurious ivory and royal-red sherwani with intricate gold embroidery, a matching royal stole, elegant traditional footwear, and a premium gold wristwatch. Give him a sophisticated royal South Indian prince appearance.

BRIDE OUTFIT:
Dress the bride in a magnificent deep-red bridal silk saree with elaborate gold zari embroidery, traditional gold temple jewellery, a grand necklace, jhumkas, bangles, maang tikka, and a beautifully decorated long braid. Give her an elegant royal princess appearance.

ENVIRONMENT:
A breathtaking royal palace courtyard with grand golden pillars, elegant arches, luxurious chandeliers, warm golden lighting, and beautifully decorated pathways. Add subtle floating flower petals and glowing golden particles. The environment should feel luxurious, cinematic, and majestic.

SCENE AND ACTION:
0–3 seconds: The groom enters the magnificent palace courtyard confidently, walking towards the camera. The camera slowly tracks backwards, revealing the grand palace.
3–6 seconds: The groom notices the bride standing near a beautifully decorated royal staircase. He smiles and gestures towards her.
6–8 seconds: The bride gracefully walks down the staircase, smiling at the groom. Her saree and jewellery move naturally.
8–10 seconds: The couple stands together in a beautiful royal pose, smiling warmly at the camera as golden flower petals gently fall around them.

DIALOGUE:
Groom, with a cheerful and playful expression:
"మా పెళ్లికి మీరందరూ తప్పకుండా రావాలి!"

ON-SCREEN TEXT:
At the end, display elegant golden 3D typography:
"YOU'RE INVITED"

VISUAL STYLE:
High-end Pixar-inspired 3D animation, cinematic camera movement, realistic fabric physics, detailed jewellery, expressive facial animation, premium royal wedding atmosphere, beautiful golden lighting, smooth character movements, professional animation quality.

IMPORTANT:
Maintain perfect character consistency with the reference image. No face changes, no extra characters, no distorted hands, no random text, no watermarks. Keep the scene visually rich but uncluttered.`
      },
      {
        part: 2,
        title: '2. Royal Gold – Video 2 (10 seconds)',
        build: ({ brideName, groomName, weddingDate, weddingTime, fullVenue }) => `Create the second 10-second continuation of the same premium Pixar-style 3D animated South Indian royal wedding invitation video.

CHARACTER CONSISTENCY:
Use exactly the same bride and groom from Video 1. Preserve their faces, hairstyles, outfits, jewellery, skin tones, and body proportions. Do not change their appearance.

ENVIRONMENT:
Continue inside the same luxurious royal palace. Introduce a magnificent golden wedding invitation card with intricate royal patterns, decorative gold borders, and elegant cinematic lighting.

SCENE AND ACTION:
0–3 seconds: The bride and groom stand together in the palace courtyard. They look at each other, smile, and then turn towards the camera.
3–5 seconds: A beautiful golden invitation card magically appears between them, opening with a soft golden glow and elegant floating particles.
5–8 seconds: Display the wedding details on the invitation card using clean, readable typography.

TEXT ON INVITATION CARD:
"THE ROYAL CELEBRATION"

${brideName}
&
${groomName}

${weddingDate}

${weddingTime}

${fullVenue}

8–10 seconds: The invitation card moves slightly forward towards the camera. The couple stands behind it, smiling and waving warmly. Finish with a beautiful golden sparkle transition.

FINAL ON-SCREEN TEXT:
"WE CAN'T WAIT TO CELEBRATE WITH YOU!"

VISUAL STYLE:
Premium Pixar-inspired 3D animation, luxurious royal gold aesthetics, cinematic lighting, elegant transitions, detailed palace architecture, realistic fabric movement, smooth animation, sophisticated invitation design.

IMPORTANT:
Keep the bride and groom identical to Video 1. Do not generate random names, dates, times, or venue details. Use the provided details exactly. Ensure all invitation text is readable and correctly spelled. No watermarks or extra characters.`
      }
    ]
  },
  {
    key: 'elegant_pastel_romance',
    formStyleName: 'Elegant Pastel Romance',
    promptTitle: 'Elegant Pastel Romance',
    badgeColor: '#f48fb1',
    description: 'Dreamy romantic garden with pastel pink cherry blossoms & floral arches (10s + 10s)',
    prompts: [
      {
        part: 1,
        title: '1. Elegant Pastel Romance – Video 1 (10 seconds)',
        build: () => `Create a beautiful, dreamy Pixar-style 3D animated South Indian romantic wedding invitation video, exactly 10 seconds long.

CHARACTER CONSISTENCY:
Use the exact same bride and groom from the provided master character reference image. Preserve their facial features, skin tones, hairstyles, eye shapes, body proportions, and overall identity. Do not redesign their faces.

GROOM OUTFIT:
Dress the groom in an elegant ivory sherwani with delicate pastel pink embroidery, a soft blush-pink stole, subtle gold detailing, and elegant traditional footwear. His appearance should feel sophisticated, romantic, and graceful.

BRIDE OUTFIT:
Dress the bride in a gorgeous blush-pink and ivory silk bridal saree with delicate floral embroidery, subtle gold detailing, elegant traditional jewellery, a beautiful necklace, jhumkas, bangles, maang tikka, and a long decorated braid with fresh flowers. Give her a dreamy princess-like appearance.

ENVIRONMENT:
A breathtaking romantic garden surrounded by pastel pink flowers, cherry blossoms, white roses, beautiful greenery, elegant floral arches, and a charming palace-inspired garden walkway. Soft sunlight filters through the trees. Add gently falling flower petals, floating butterflies, and a dreamy warm atmosphere.

SCENE AND ACTION:
0–3 seconds: The groom walks slowly through a beautiful flower-covered garden pathway. The camera smoothly follows him as petals gently fall around him.
3–6 seconds: He notices the bride standing beneath a magnificent floral arch. She smiles shyly and looks towards him.
6–8 seconds: The bride gracefully walks towards the groom. Her saree moves naturally in the gentle breeze, and butterflies flutter around the flowers.
8–10 seconds: The couple stands together beneath the floral arch, smiling warmly at each other before looking towards the camera.

DIALOGUE:
Groom, with a sweet and excited expression:
"మా జీవితంలో కొత్త ప్రయాణం మొదలవుతోంది... మీరందరూ రావాలి!"

ON-SCREEN TEXT:
Display elegant, delicate typography:
"A BEAUTIFUL BEGINNING"

VISUAL STYLE:
High-end Pixar-inspired 3D animation, dreamy romantic atmosphere, soft pastel pink and ivory colour palette, cinematic depth of field, delicate lighting, beautiful flower details, realistic fabric movement, expressive facial animation, smooth camera movement, premium wedding-film quality.

IMPORTANT:
Maintain perfect character consistency with the provided reference image. No face changes, no extra characters, no distorted hands, no random text, no watermarks. Avoid overly saturated colours or dark environments.`
      },
      {
        part: 2,
        title: '2. Elegant Pastel Romance – Video 2 (10 seconds)',
        build: ({ brideName, groomName, weddingDate, weddingTime, fullVenue }) => `Create the second 10-second continuation of the same dreamy Pixar-style 3D animated South Indian romantic wedding invitation video.

CHARACTER CONSISTENCY:
Use exactly the same bride and groom from Video 1. Preserve their facial features, hairstyles, skin tones, outfits, jewellery, and body proportions. Do not change their appearance.

ENVIRONMENT:
Continue in the same beautiful romantic garden. Introduce a magical floating wedding invitation card decorated with delicate pink flowers, ivory floral patterns, elegant golden borders, and soft glowing particles.

SCENE AND ACTION:
0–3 seconds: The bride and groom stand together beneath the floral arch. They exchange a loving smile and gently turn towards the camera.
3–5 seconds: A beautiful pastel invitation card slowly appears between them, surrounded by floating flower petals and tiny glowing butterflies. The card gracefully opens.
5–8 seconds: Display the wedding details on the invitation card with clean, elegant, readable typography.

TEXT ON INVITATION CARD:
"OUR FOREVER BEGINS"

${brideName}
&
${groomName}

${weddingDate}

${weddingTime}

${fullVenue}

8–10 seconds: The invitation card moves gently towards the camera. The couple stands behind it, smiling and waving warmly. Finish with a soft floral transition as petals fill the screen.

FINAL ON-SCREEN TEXT:
"JOIN US FOR OUR BEAUTIFUL BEGINNING"

VISUAL STYLE:
Premium Pixar-inspired 3D animation, elegant pastel pink and ivory palette, dreamy garden atmosphere, delicate floral decorations, cinematic lighting, smooth transitions, realistic fabric movement, beautiful invitation-card animation, high-quality character animation.

IMPORTANT:
Keep the bride and groom identical to Video 1. Do not generate random names, dates, times, or venue details. Use the provided details exactly. Ensure all invitation text is readable and correctly spelled. No watermarks or extra characters.`
      }
    ]
  },
  {
    key: 'floral_botanical_romance',
    formStyleName: 'Floral Botanical Romance',
    promptTitle: 'The Beautiful Journey (Floral Botanical Romance)',
    badgeColor: '#ce93d8',
    description: 'Cinematic storytelling short film: Village sunrise, family preparations & mandapam finale (10s + 10s)',
    prompts: [
      {
        part: 1,
        title: 'Video 1 – The Beautiful Journey (10 seconds)',
        build: () => `Create an extraordinary Pixar-quality 3D animated short film featuring the same South Indian bride and groom from the provided master character reference images.
This is a cinematic STORYTELLING film, not a normal wedding invitation montage.

CHARACTER CONSISTENCY:
Use the exact same bride and groom from the reference images. Preserve their facial identity, skin tones, hairstyles, eye shapes and body proportions.

OUTFITS:
Groom: Elegant ivory traditional sherwani with rich maroon detailing and subtle gold embroidery.
Bride: Beautiful traditional maroon and gold Kanjeevaram bridal saree, elegant temple jewellery, decorated braid with jasmine flowers.

STORY: "A NEW CHAPTER"

SCENE 1 (0–3 seconds):
Open with a breathtaking aerial cinematic shot of a beautiful South Indian village during sunrise. Golden sunlight illuminates traditional houses, temple towers, green trees and a decorated pathway. A gentle instrumental orchestral soundtrack begins.

SCENE 2 (3–6 seconds):
Cut to a beautiful traditional home. The groom's family is happily preparing for a celebration. Someone carefully decorates the entrance with mango leaves and flower garlands. The groom watches with a joyful smile.

SCENE 3 (6–10 seconds):
Transition to the bride's home. Her family lovingly helps her prepare. The bride sits gracefully while her mother places a beautiful flower in her hair. The bride smiles emotionally. The camera slowly moves closer to her face.

DIALOGUE:
Narrator, warm and emotional Telugu voice:
"రెండు కుటుంబాలు... ఎన్నో కలలు... ఒక అందమైన కొత్త ప్రయాణానికి ఆరంభం."

ENDING TEXT:
"TWO FAMILIES. ONE BEAUTIFUL BEGINNING."

VISUAL STYLE:
Exceptional Pixar-quality 3D animation, cinematic storytelling, beautiful South Indian cultural details, expressive characters, realistic traditional clothing, emotional facial animation, warm sunrise lighting, smooth cinematic camera movements, premium animated movie quality.

AUDIO:
Beautiful orchestral background music with gentle Indian classical instrumental elements. Clear, natural Telugu narration.

IMPORTANT:
Do not show invitation cards or wedding details in this part. Do not make characters pose for the camera. Focus on family emotions, preparations and anticipation. No comedy or double-meaning dialogue.`
      },
      {
        part: 2,
        title: 'Video 2 – The Grand Celebration (10 seconds)',
        build: ({ brideName, groomName, weddingDate, weddingTime, fullVenue }) => `Create the spectacular final 10-second continuation of the same Pixar-quality 3D animated South Indian wedding story.

CHARACTER CONSISTENCY:
Use the exact same bride and groom from Part 1. Preserve their facial identity, skin tones, hairstyles and body proportions. Show them now wearing their magnificent wedding outfits.

STORY: "THE CELEBRATION BEGINS"

SCENE 1 (0–3 seconds):
A grand traditional South Indian wedding mandapam decorated with beautiful flowers, golden lamps, banana leaves and traditional decorations. The camera flies through the entrance, revealing a breathtaking celebration atmosphere.

SCENE 2 (3–6 seconds):
Show the bride and groom entering the beautifully decorated mandapam from opposite sides. Their families watch proudly and happily. The couple exchanges a warm, emotional smile as flower petals fall around them.

DIALOGUE:
Narrator, emotional and joyful Telugu voice:
"మా జీవితంలో ఈ ప్రత్యేకమైన వేడుకకు... మీ రాకే మా ఆనందం!"

SCENE 3 (6–8 seconds):
The camera rises above the mandapam. Thousands of glowing golden particles and flower petals transform into an elegant royal wedding announcement.

DISPLAY EXACT TEXT:
"THE CELEBRATION BEGINS"

${brideName}
&
${groomName}

${weddingDate}

${weddingTime}

${fullVenue}

SCENE 4 (8–10 seconds):
Finish with a magnificent cinematic wide shot of the wedding mandapam. The invitation details remain clearly visible in an elegant frame.

FINAL TEXT:
"YOUR PRESENCE WILL MAKE OUR DAY COMPLETE."

VISUAL STYLE:
High-end Pixar-quality 3D animation, grand South Indian wedding atmosphere, breathtaking cinematic camera movement, realistic traditional decorations, beautiful golden lighting, expressive characters, magical flower-petal effects, emotional orchestral soundtrack.

AUDIO:
Continue the orchestral music from Part 1, building into a grand celebratory finale. Narration must be clear, natural and correctly pronounced Telugu.

IMPORTANT:
Maintain perfect continuity with Part 1. Do not change character faces or outfits unexpectedly. Do not use random names, dates, times or venues. Use the provided details exactly. Ensure invitation text is readable, correctly spelled and professionally arranged. No watermarks or extra characters.`
      }
    ]
  },
  {
    key: 'temple_heritage',
    formStyleName: 'Temple Heritage',
    promptTitle: 'Temple Heritage',
    badgeColor: '#ff7043',
    description: '9:16 vertical playful Tanglish South Indian temple courtyard & pop-up mandapam diorama (10s + 10s)',
    prompts: [
      {
        part: 1,
        title: 'Video 1 – Temple Heritage (10 seconds)',
        build: ({ brideName, groomName }) => `Pixar-style 3D animated wedding invitation video, 10 seconds total, 1080p, vertical 9:16 aspect ratio. Warm golden-hour lighting, vibrant saturated colors, soft global illumination, rounded exaggerated character proportions with big expressive eyes, smooth interpolated cinematic camera motion. Native synchronized audio throughout — no separate voiceover track needed.

[0:00–0:05] Scene 1: Open on a lively animated South Indian wedding courtyard — marigold and jasmine garlands framing a decorated gopuram style entrance, banana leaf stalks on either side, a brass diya glowing in the foreground, rangoli pattern on the floor. Camera cranes down slowly from the entrance arch to reveal a Pixar-style GROOM character, ${groomName} — round friendly face, thick moustache, cream silk dhoti-kurta with gold zari border, red angavastram draped over one shoulder. He pops his head out from behind a pillar with an excited grin, comically startling a nearby animated peacock, which flaps and squawks and darts off. He turns to camera, throws both hands up, and speaks (lip-synced, cheerful Tanglish): "Ey andharu, randi randi — pedda news undi mee kosam!" On-screen text bounces in from the bottom third in a bold gold serif font with a soft glow, word-by-word reveal timed to his speech: "YOU'RE INVITED". Audio: playful nadaswaram sting plus a light comedic "boing" on the peacock startle.

[0:05–0:10] Scene 2: Smooth whip-pan to a Pixar-style BRIDE character, ${brideName}, entering from the side — deep maroon-and-gold kanjeevaram silk saree, jasmine flowers woven into her hair, statement gold jewelry, warm shy-but-mischievous smile. She playfully swats the groom's arm for scaring the peacock; both laugh, then turn arm-in-arm to face camera directly. Camera pulls back to a wide shot revealing both characters against the full decorated mandapam. Flower petals drift down gently in slow motion. Dialogue (lip-synced, warm Tanglish): "${brideName} and ${groomName} పెళ్లికి, meeru anthaa randi — maa పెళ్లికి welcome!" On-screen text scales in with a gentle bounce, gold serif on a soft cream card: "WE'RE GETTING MARRIED", followed a beat later by smaller text below it: "${brideName} & ${groomName}". Hold the final frame for a beat with a soft vignette and subtle sparkle particles over the couple.`
      },
      {
        part: 2,
        title: 'Video 2 – Temple Heritage (10 seconds)',
        build: ({ brideName, groomName, weddingDate, weddingTime, venueName, city, fullVenue }) => {
          const templeVenueLine = venueName && city
            ? `${venueName}, ${city}`
            : fullVenue;
          return `Pixar-style 3D animated wedding invitation video, 10 seconds total, 1080p, vertical 9:16 aspect ratio, same characters and art style as the previous clip — cream-and-gold dhoti-kurta GROOM ${groomName}, maroon-and-gold kanjeevaram saree BRIDE ${brideName}. Warm golden hour lighting, vibrant saturated colors, smooth cinematic camera motion. Native synchronized audio throughout.

[0:00–0:05] Scene 1: Camera opens on an animated invitation card floating in 3D space, unfolding pop-up-book style to reveal a miniature diorama of the wedding venue — a traditional pillared kalyana mandapam hall with hanging garlands and oil lamps. The groom pokes his head in from the top of frame and unrolls a scroll like a royal proclamation, exaggeratedly formal; the bride taps her foot and rolls her eyes fondly at his theatrics. Comedic sound effects: a parchment "fwoop" unroll plus a light comedic drum roll. Dialogue (lip-synced, cheerful Tanglish): "Venue, date anni ikkada undi — carefully chudandi mari!" On-screen text animates in as elegant gold cards flipping in one after another, timed to the narration: "VENUE: ${templeVenueLine}", then "DATE: ${weddingDate}", then "TIME: ${weddingTime}".

[0:05–0:10] Scene 2: Camera pulls back as both characters strike a playful pose — the groom sets a giant animated alarm clock/calendar prop that comically rings and shakes; the bride laughingly swats it quiet. Both point directly at camera with big warm smiles. Background score builds into an upbeat nadaswaram-and-dholak fusion outro. Dialogue (lip-synced, warm Tanglish): "Date save cheskondi, maruchipoku — maa పెళ్లికి తప్పకుండా రావాలి!" On-screen text bounces in with a playful wobble, bold gold serif: "SAVE THE DATE", followed by smaller text beneath: "Don't miss it — see you there!" Final frame: both characters wave at camera, flower petals fall, soft freeze-frame with warm vignette and gentle sparkle particles.`;
        }
      }
    ]
  }
];

/**
 * Resolves a project's videoStyle string to one of the 4 style keys.
 */
export function resolveVideoPromptStyleKey(videoStyle) {
  if (!videoStyle || typeof videoStyle !== 'string') return 'royal_gold';
  const normalized = videoStyle.toLowerCase().trim();

  if (normalized.includes('royal') || normalized.includes('gold')) {
    return 'royal_gold';
  }
  if (normalized.includes('pastel') || normalized.includes('elegant')) {
    return 'elegant_pastel_romance';
  }
  if (
    normalized.includes('floral') ||
    normalized.includes('botanical') ||
    normalized.includes('journey') ||
    normalized.includes('beautiful')
  ) {
    return 'floral_botanical_romance';
  }
  if (normalized.includes('temple') || normalized.includes('heritage')) {
    return 'temple_heritage';
  }

  return 'royal_gold';
}

/**
 * Checks whether the project's videoStyle cleanly maps to one of our 4 known styles.
 */
export function isKnownVideoPromptStyle(videoStyle) {
  if (!videoStyle || typeof videoStyle !== 'string') return false;
  const normalized = videoStyle.toLowerCase().trim();
  return (
    normalized.includes('royal') ||
    normalized.includes('gold') ||
    normalized.includes('pastel') ||
    normalized.includes('elegant') ||
    normalized.includes('floral') ||
    normalized.includes('botanical') ||
    normalized.includes('journey') ||
    normalized.includes('beautiful') ||
    normalized.includes('temple') ||
    normalized.includes('heritage')
  );
}

/**
 * Extracts and normalizes default wedding placeholder values from a Firestore wedding_cards project.
 */
export function extractWeddingPromptDetails(project) {
  if (!project) {
    return {
      brideName: '[BRIDE NAME]',
      groomName: '[GROOM NAME]',
      weddingDate: '[WEDDING DATE]',
      weddingTime: '[WEDDING TIME]',
      venueName: '[VENUE NAME]',
      city: '',
      venueAddress: ''
    };
  }

  const formattedDate = formatWeddingDate(project.weddingDate);
  const weddingDate = formattedDate && formattedDate !== '-' ? formattedDate : '';
  const venueName = (project.venueName || '').trim();
  const venueAddress = (project.venueAddress || '').trim();
  const explicitCity = (project.city || project.venueCity || '').trim();

  // Attempt to derive a clean city if explicit city field isn't set and address has commas
  let derivedCity = explicitCity;
  if (!derivedCity && venueAddress) {
    const parts = venueAddress
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      // Take last meaningful city-like segment (strip trailing pincode digits if present)
      const lastPart = parts[parts.length - 1].replace(/\b\d{6}\b/g, '').replace(/[-–]+$/g, '').trim();
      if (lastPart) {
        derivedCity = lastPart;
      } else if (parts.length > 1) {
        derivedCity = parts[parts.length - 2];
      }
    }
  }

  return {
    brideName: (project.brideName || '').trim(),
    groomName: (project.groomName || '').trim(),
    weddingDate,
    weddingTime: (project.weddingTime || '').trim(),
    venueName,
    city: derivedCity,
    venueAddress
  };
}

/**
 * Computes safe display values for prompt string substitution.
 */
export function buildPromptVars(details) {
  const brideName = details.brideName?.trim() || '[BRIDE NAME]';
  const groomName = details.groomName?.trim() || '[GROOM NAME]';
  const weddingDate = details.weddingDate?.trim() || '[WEDDING DATE]';
  const weddingTime = details.weddingTime?.trim() || '[WEDDING TIME]';
  const venueName = details.venueName?.trim() || '';
  const venueAddress = details.venueAddress?.trim() || '';
  const city = details.city?.trim() || '';

  let fullVenue = '[VENUE]';
  if (venueName && venueAddress) {
    // Avoid duplicating venueName if address already starts with it
    if (venueAddress.toLowerCase().includes(venueName.toLowerCase())) {
      fullVenue = venueAddress;
    } else {
      fullVenue = `${venueName}, ${venueAddress}`;
    }
  } else if (venueName && city) {
    fullVenue = `${venueName}, ${city}`;
  } else if (venueName) {
    fullVenue = venueName;
  } else if (venueAddress) {
    fullVenue = venueAddress;
  } else if (city) {
    fullVenue = city;
  }

  return {
    brideName,
    groomName,
    weddingDate,
    weddingTime,
    venueName: venueName || '[VENUE NAME]',
    city,
    fullVenue
  };
}
