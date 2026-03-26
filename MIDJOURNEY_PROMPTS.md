# Midjourney Prompts - La Brulerie

## Direction Artistique Globale

**Marque** : La Brulerie - Torrefaction artisanale, Paris
**Positionnement** : Premium accessible, artisanal, chaleureux
**References visuelles** : Kinfolk Magazine, Cereal Magazine, Blue Bottle Coffee, Verve Coffee Roasters
**Style photographique** : Photographie editoriale premium, lumiere naturelle chaude, tons terreux/bruns, ambiance cosy premium

### Design System - Palette de couleurs

```
Palette principale
  Espresso    #1A1A1A   Noir profond (fond principal)
  Roast       #2C1810   Brun fonce
  Crema       #F7F5F3   Blanc casse
  Caramel     #C4956A   Dore (accent principal)
  Copper      #B87333   Cuivre
  Forest      #2D5016   Vert foret

Tons derives
  Warm brown  #3C2415   Marron chaud
  Cream gold  #D4C4B0   Creme dore
  Sage green  #9CAF88   Vert sauge
  Tea green   #7B9E6B   Vert the
```

### Conventions Midjourney

**Toujours inclure** :
- `--v 6.1 --q 2` (version et qualite)
- `--style raw` (realisme photographique, sauf backgrounds abstraits)
- `--no text, words, letters, logo, watermark, signature` (jamais de texte)

**Direction photographique commune** :
- Lumiere naturelle, directionnelle, chaude (golden hour ou matin)
- Surfaces recurrentes : bois vieilli, lin, cuivre, ceramique artisanale, brique
- Leger grain photographique (film-like) pour authenticite
- Tons caramel/cuivre/espresso pour le cafe, sage/forest/cream pour le the
- Chaleureux mais aere, jamais surcharge

### Nommage des fichiers

```
[PAGE]-[BLOC]-[VARIANTE].png

Exemples :
  home-hero-v1.png
  home-cat-cafe-v1.png
  home-cat-the-v1.png
  home-cat-coffrets-v1.png
  home-storytelling-v1.png
  histoire-hero-v1.png
  histoire-ch1-declic-v1.png
  histoire-ethiopie-transition-v1.png
  histoire-ch2-revelation-v1.png
  histoire-ch3-epreuve-v1.png
  product-texture-cafe-v1.png
  product-texture-the-v1.png
  products-banner-cafe-v1.png
  products-banner-the-v1.png
  products-banner-coffrets-v1.png
  placeholder-cafe-v1.png
  placeholder-the-v1.png
```

---

## PRIORITE HAUTE

---

### 1. Hero Principal - Page d'Accueil

**Page** : `page.tsx` - Section hero (60vh, gradient `from-espresso via-roast to-espresso/80`)
**Ratio** : 16:9 (1920x1080)
**Fichier** : `home-hero-v1.png`
**Note** : Le hero actuel est un gradient CSS pur sans image. L'image sera recouverte d'un gradient sombre. Le texte est a gauche. Le sujet principal doit etre centre-droit. L'image doit rester lisible meme tres assombrie (bon contraste, sujets nets).

**Prompt principal** :
```
Atmospheric artisanal coffee roasting workshop, freshly roasted coffee beans cascading from a vintage copper drum roaster, wisps of aromatic smoke catching warm golden morning light streaming through tall industrial windows, exposed brick walls, burlap sacks of green coffee in the background, the right side of the frame holds the focal point with breathing room on the left for text overlay, rich warm brown and caramel tones, shallow depth of field, professional editorial food photography, shot on medium format Hasselblad, natural grain --ar 16:9 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante A** (plus lifestyle, barista) :
```
Barista hands carefully pouring water from a copper gooseneck kettle into a ceramic pour-over dripper, steam rising gracefully in warm directional sunlight from the right, scattered roasted coffee beans on a worn oak counter, soft bokeh background showing an artisanal Parisian workshop with burlap sacks and a copper roasting drum, warm brown and golden tones throughout, left third of frame intentionally darker and emptier for text overlay, editorial food photography, shot on 35mm film --ar 16:9 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 2. Carte Categorie Cafes - Page d'Accueil

**Page** : `page.tsx` - Card cliquable "Cafes" avec fond degrade crema, icone mug
**Ratio** : 16:9 (800x450)
**Fichier** : `home-cat-cafe-v1.png`
**Note** : Utilise comme fond subtil de la card categorie. Doit fonctionner avec un overlay et du texte par-dessus.

**Prompt principal** :
```
Artistic close-up of freshly roasted coffee beans in warm amber side light, a few beans in sharp focus in the foreground with beautiful soft golden bokeh behind, rich dark brown and caramel tones, oily sheen visible on dark roasted beans, subtle wisps of smoke, warm copper undertones, minimalist food photography, clean composition with negative space, dark moody atmosphere --ar 16:9 --s 200 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Single espresso shot in a handcrafted ceramic cup from a slight overhead angle, perfect golden-brown crema with beautiful marbling, scattered whole coffee beans on warm oak surface, soft natural side light creating warm shadows, minimal composition, artisanal cafe atmosphere, warm brown and caramel tones --ar 16:9 --s 200 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 3. Carte Categorie Thes - Page d'Accueil

**Page** : `page.tsx` - Card cliquable "Thes" avec fond degrade vert pale, icone feuille
**Ratio** : 16:9 (800x450)
**Fichier** : `home-cat-the-v1.png`
**Note** : Meme format que la carte cafe, tonalite verte.

**Prompt principal** :
```
Delicate loose leaf green tea scattered on a light linen cloth, soft diffused natural morning light, a small ceramic tea bowl with pale green tea steaming gently, fresh and dried tea leaves together creating texture, sage green and cream color palette, serene minimalist aesthetic, zen-inspired food photography, clean composition --ar 16:9 --s 200 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Japanese cast iron teapot and a translucent jade-colored cup of steaming green tea, soft morning light from a nearby window, bamboo mat underneath, a single fresh tea leaf resting on the saucer, muted green and warm cream tones, wabi-sabi aesthetic, clean and serene, editorial still life photography --ar 16:9 --s 200 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 4. Carte Categorie Coffrets - Page d'Accueil

**Page** : `page.tsx` - Card cliquable "Coffrets" avec fond degrade burgundy, icone cadeau
**Ratio** : 16:9 (800x450)
**Fichier** : `home-cat-coffrets-v1.png`
**Note** : Doit evoquer le luxe accessible et le cadeau premium.

**Prompt principal** :
```
Elegant gift box arrangement on a warm oak surface, premium matte black box opened revealing kraft paper coffee and tea pouches inside, tissue paper, a small handwritten card visible, warm golden side lighting, a few scattered coffee beans and loose tea leaves around the box, festive yet refined atmosphere, warm brown and gold tones, premium unboxing experience, artisanal e-commerce product photography --ar 16:9 --s 250 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Two kraft paper pouches beautifully arranged in a black gift box with copper foil accents, twine and dried flowers as decoration, warm directional light from the right, clean wooden surface, premium artisanal packaging aesthetic, warm caramel and espresso tones, editorial product photography, sense of luxury meets handcraft --ar 16:9 --s 250 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 6. Hero Histoire - Page Notre Histoire

**Page** : `notre-histoire/page.tsx` - Hero immersif 70vh, overlay gradient `from-espresso/95 via-espresso/80 to-espresso/60`
**Ratio** : 16:9 (1920x1080)
**Fichier** : `histoire-hero-v1.png`
**Note** : Actuellement utilise une image uxpilot. Doit etre une vraie scene d'atelier. Ambiance intime, cinematographique. Le texte hero est "On m'a dit que c'etait impossible."

**Prompt principal** :
```
Atmospheric interior of a small artisanal Parisian coffee roasting atelier, a lone figure standing by a large vintage copper roasting machine, dramatic warm light from a tall industrial window cutting through the smoky air, dust particles and smoke visible in the light beam, exposed brick walls, burlap coffee sacks stacked in background, cinematic mood, sense of solitude and determination, warm sepia undertones, documentary photography, shot on medium format, shallow depth of field --ar 16:9 --s 350 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** (plus metaphorique) :
```
Silhouette of a person standing at the entrance of a small coffee workshop looking out at golden morning light, warm backlight filling the frame, interior filled with roasting equipment and burlap sacks, dust motes floating in the air beam, contrast between dark workshop interior and bright outside world, metaphor for a leap of faith and new beginnings, cinematic wide shot, warm amber tones, documentary style --ar 16:9 --s 400 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 8. Transition Ethiopie - Page Notre Histoire

**Page** : `notre-histoire/page.tsx` - Section pleine largeur immersive (50vh), overlay gradient du bas, texte "Yirgacheffe, Ethiopie / La ou tout a commence"
**Ratio** : 16:9 (1920x1080)
**Fichier** : `histoire-ethiopie-transition-v1.png`
**Note** : Actuellement la meme image uxpilot que le hero. Doit etre une vraie image de plantation ethiopienne, epoustouflante.

**Prompt principal** :
```
Sweeping panoramic view of Ethiopian coffee highlands near Yirgacheffe, terraced green hills covered with coffee plants stretching to the horizon, soft morning mist clinging to the valleys between hills, warm golden sunlight breaking through dramatic clouds, a narrow dirt path winding through the lush plantation, sense of discovery and vastness, rich green vegetation with warm earth tones, editorial travel photography, shot on medium format camera, breathtaking landscape --ar 16:9 --s 400 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Ethiopian coffee plantation at golden hour, close-up of lush green coffee cherry branches with ripe red cherries in the foreground, misty blue highlands stretching into the soft background, warm sunlight filtering through the canopy creating dappled light, sense of altitude and terroir, rich saturated greens and warm golden tones, documentary travel photography, magical atmosphere --ar 16:9 --s 350 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 16. Placeholder Cafe - Image par defaut produit

**Usage** : Image affichee quand un produit cafe n'a pas de photo. Actuellement une icone FontAwesome.
**Ratio** : 1:1 carre (800x800)
**Fichier** : `placeholder-cafe-v1.png`
**Note** : Doit etre generique, elegant, et fonctionner pour n'importe quel cafe. Fond neutre clair.

**Prompt principal** :
```
Elegant artisanal kraft paper coffee pouch standing upright on a clean light cream surface, minimal design without any visible text or branding, matte finish, twine closure at the top, a few scattered roasted coffee beans around the base, soft diffused overhead light creating gentle shadows, warm brown and cream tones, clean product photography on neutral background, centered composition, professional still life --ar 1:1 --s 150 --style raw --no text, words, letters, logo, watermark, signature, label, brand, writing --v 6.1 --q 2
```

**Variante** (plus abstrait) :
```
Beautifully arranged pile of freshly roasted coffee beans on a clean cream linen surface, overhead view, soft even lighting, rich dark brown and mahogany tones with slight oily sheen, centered in frame with ample negative space around, minimal and elegant, professional food photography, warm undertone, perfect for a product placeholder --ar 1:1 --s 150 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 17. Placeholder The - Image par defaut produit

**Usage** : Image affichee quand un produit the n'a pas de photo. Actuellement une icone FontAwesome.
**Ratio** : 1:1 carre (800x800)
**Fichier** : `placeholder-the-v1.png`
**Note** : Meme principe que le placeholder cafe, mais en vert.

**Prompt principal** :
```
Elegant matte paper tea pouch in sage green tones standing upright on a clean light cream surface, minimal design without any visible text or branding, delicate fold closure, a few scattered loose green tea leaves around the base, soft diffused overhead light, sage green and warm cream color palette, clean product photography on neutral background, centered composition, professional still life, serene aesthetic --ar 1:1 --s 150 --style raw --no text, words, letters, logo, watermark, signature, label, brand, writing --v 6.1 --q 2
```

**Variante** (plus abstrait) :
```
Carefully arranged loose leaf green tea on a clean cream linen surface, overhead view, soft even lighting, varying shades of green from sage to forest, individual leaf shapes clearly visible with some rolled and some unfurled, centered in frame with ample negative space around, minimal and elegant, professional macro food photography, cool green undertone, perfect for a product placeholder --ar 1:1 --s 150 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

## PRIORITE MOYENNE

---

### 5. Storytelling Atelier - Page d'Accueil

**Page** : `page.tsx` - Section storytelling `bg-roast`, image 4:3 a droite (`aspect-[4/3] rounded-2xl`), a cote de la citation et des stats
**Ratio** : 4:3 (1000x750)
**Fichier** : `home-storytelling-v1.png`
**Note** : Actuellement une image uxpilot (`a5eb8ffbd0-91a7bbad48d529fe8de0.png`). Le torrefacteur est au travail, ambiance industrielle artisanale.

**Prompt principal** :
```
Master coffee roaster carefully checking beans inside a vintage copper drum roaster, dramatic warm side lighting in an artisanal Parisian workshop, visible smoke and steam catching the light, the roaster wears a simple linen apron and is focused on the craft, industrial brick walls and wooden shelves in background, copper equipment and brass details visible, warm brown and copper tones, documentary editorial style, sense of craftsmanship and quiet dedication, shot on 35mm --ar 4:3 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Interior of a small artisanal coffee roasting workshop bathed in warm window light, a professional roasting machine with visible copper drum and analog dials in the center, burlap sacks of green coffee beans on wooden pallets, glass jars with coffee samples on shelves, warm tungsten lighting mixed with natural light, organized chaos of a working atelier, warm industrial Parisian aesthetic, documentary photography --ar 4:3 --s 250 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 7. Chapitre 1 "Le Declic" - Page Notre Histoire

**Page** : `notre-histoire/page.tsx` - Illustration chapitre, colonne droite (2 cols sur 5)
**Ratio** : 3:4 portrait (600x800)
**Fichier** : `histoire-ch1-declic-v1.png`
**Note** : Actuellement un placeholder gradient avec icone briefcase. Le chapitre parle d'un homme en CDI qui a un declic avec son mauvais cafe d'open space. L'image doit evoquer la transition du monde corporate vers la passion.

**Prompt principal** :
```
A disposable office coffee cup sitting abandoned on a sterile white desk in an empty open-plan office, morning light from fluorescent ceiling and a distant window, the cup is slightly crushed and half-empty, a blurred laptop and office supplies in background, muted corporate grey and beige tones contrasting with a single warm ray of golden sunlight hitting the cup, metaphor for monotony and yearning for something more, documentary editorial photography, melancholic yet hopeful mood --ar 3:4 --s 250 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** (plus symbolique) :
```
Split composition: left side shows a grey office desk with a bland white paper cup, right side shows warm golden light illuminating a handcrafted ceramic coffee cup with steam rising, the transition between the two halves is a soft gradient, metaphor for transformation, warm right side contrasting with cool left side, editorial conceptual photography, thoughtful composition --ar 3:4 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 9. Chapitre 2 "La Revelation" - Page Notre Histoire

**Page** : `notre-histoire/page.tsx` - Illustration chapitre, colonne gauche (2 cols sur 5), ratio 4:3
**Ratio** : 4:3 (800x600)
**Fichier** : `histoire-ch2-revelation-v1.png`
**Note** : Actuellement un placeholder gradient avec icone globe. Le chapitre parle du voyage en Ethiopie, de la rencontre avec les producteurs et de la premiere tasse qui change la vie.

**Prompt principal** :
```
Traditional Ethiopian coffee ceremony scene outdoors, a woman gracefully pouring coffee from a jebena clay pot into small handleless cups, glowing charcoal beneath the pot, aromatic smoke rising in the warm afternoon light, green Ethiopian highlands softly blurred in the background, ripe red coffee cherries in a basket nearby, cultural authenticity and warmth, rich saturated earth tones with green accents, documentary photography, intimate and reverent atmosphere --ar 4:3 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Close-up of weathered hands gently holding freshly picked bright red coffee cherries, Ethiopian farmer in soft golden afternoon light, blurred green hillside plantation behind, rich saturated colors, sense of connection between human and land, intimate documentary photography, warm earth tones with vibrant red and green accents --ar 4:3 --s 250 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 10. Chapitre 3 "L'Epreuve" - Page Notre Histoire

**Page** : `notre-histoire/page.tsx` - Section fond espresso, image a gauche d'un grid 2 colonnes, ratio 16:9
**Ratio** : 16:9 (800x450)
**Fichier** : `histoire-ch3-epreuve-v1.png`
**Note** : Actuellement un placeholder gradient avec icone wrench. Le chapitre parle des debuts dans un garage, d'un torrefacteur achete sur Le Bon Coin, de 247 lots rates.

**Prompt principal** :
```
Small improvised coffee roasting setup in a dimly lit garage workshop, a well-used vintage coffee roaster on a sturdy workbench, scattered notebooks and coffee samples in small glass jars, raw green coffee beans spilling from a paper bag, a single warm overhead bulb casting dramatic shadows, evidence of experimentation and learning everywhere, organized mess of a passionate beginner, warm nostalgic atmosphere with dark shadows, documentary photography, sense of humble beginnings --ar 16:9 --s 250 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Overhead view of a cluttered workshop workbench, small coffee roaster surrounded by handwritten notes, coffee bean samples in rows of small jars labeled with tape, a worn notebook open with tasting notes, a few tools scattered around, warm amber light from a desk lamp, the organized chaos of relentless experimentation, warm brown and copper tones on a dark background, documentary flat lay photography --ar 16:9 --s 200 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 13. Banner Collection Cafes - Page Catalogue

**Page** : `products/page.tsx` - Section hero `bg-roast` avec texte "Cafes d'Exception". Actuellement fond uni colore.
**Ratio** : 21:9 ultra-wide (1920x820)
**Fichier** : `products-banner-cafe-v1.png`
**Note** : Sera utilise comme image de fond de la section hero du catalogue filtre "Cafes". Le texte est blanc sur le cote gauche.

**Prompt principal** :
```
Artistic macro photograph of freshly roasted coffee beans filling the frame, extreme shallow depth of field, warm golden side lighting creating dramatic long shadows, rich chocolate brown and amber tones, a few beans in perfect focus with beautiful golden bokeh behind, oily surfaces catching light highlights, abstract and elegant, darker on left side fading to warm light on right, professional food macro photography --ar 21:9 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Wide panoramic view inside a coffee roasting workshop, copper roasting drum in center frame, warm amber light streaming from windows, steam and smoke creating atmospheric depth layers, blurred burlap sacks and wooden shelves in background, focus on the gleaming machine, dark moody palette with warm copper and gold highlights, editorial industrial photography --ar 21:9 --s 350 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 14. Banner Collection Thes - Page Catalogue

**Page** : `products/page.tsx` - Section hero `bg-tea` avec texte "Thes d'Exception". Meme structure.
**Ratio** : 21:9 ultra-wide (1920x820)
**Fichier** : `products-banner-the-v1.png`

**Prompt principal** :
```
Artistic macro photograph of loose leaf green tea leaves in extreme shallow depth of field, soft diffused natural light from above, sage green and silver tones, delicate rolled and unfurled tea leaves in perfect focus with dreamy soft bokeh behind, fresh and luminous quality, abstract and elegant, soft green palette fading to cream on edges, professional food macro photography --ar 21:9 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

**Variante** :
```
Wide panoramic view of a Japanese tea garden at dawn, neat rows of perfectly manicured tea bushes stretching into soft morning mist, gentle golden sunlight filtering through, dew glistening on fresh green leaves, serene and peaceful atmosphere, muted green and warm cream palette, dreamy and atmospheric, editorial landscape photography --ar 21:9 --s 400 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

## PRIORITE BASSE

---

### 11. Hero Produit Cafe - Texture fond

**Page** : `product/[id]/ProductDetailClient.tsx` - Fond subtil derriere le gradient hero produit cafe
**Ratio** : 16:9 (1920x600)
**Fichier** : `product-texture-cafe-v1.png`
**Note** : Doit etre tres subtil, quasi une texture. Sera tres assombrie par un overlay. Tons tres sombres, presque abstraits.

**Prompt principal** :
```
Top-down macro view of roasted coffee beans filling the entire frame, very dark and moody, minimal contrast, warm espresso brown tones almost fading to black, oily sheen barely visible, seamless texture potential, soft overhead lighting, extremely subtle and uniform, perfect for a dark website background texture behind text --ar 16:9 --s 100 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 12. Hero Produit The - Texture fond

**Page** : `product/[id]/ProductDetailClient.tsx` - Fond subtil derriere le gradient hero produit the
**Ratio** : 16:9 (1920x600)
**Fichier** : `product-texture-the-v1.png`
**Note** : Meme principe, mais en tons verts tres sombres.

**Prompt principal** :
```
Top-down macro view of loose green tea leaves filling the entire frame, very dark and moody, minimal contrast, deep forest green tones almost fading to black, subtle leaf textures barely visible, seamless texture potential, soft overhead lighting, extremely subtle and uniform, perfect for a dark website background texture behind text --ar 16:9 --s 100 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### 15. Banner Collection Coffrets - Page Catalogue

**Page** : `products/page.tsx` - Section hero `bg-burgundy` avec texte "Coffrets Cadeaux"
**Ratio** : 21:9 ultra-wide (1920x820)
**Fichier** : `products-banner-coffrets-v1.png`

**Prompt principal** :
```
Elegant flat lay arrangement of premium coffee and tea gift boxes on a dark surface, matte black and kraft paper packaging with copper ribbon accents, tissue paper delicately arranged, scattered coffee beans and tea leaves as decoration, warm directional side lighting creating luxurious shadows, rich burgundy and gold tones mixed with espresso browns, editorial product photography, sense of curated luxury and artisanal care --ar 21:9 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

## IMAGES BONUS ET ASSETS GENERAUX

---

### B1. Texture Seamless Cafe

**Usage** : Fond de sections, pattern CSS repetable, element decoratif
**Ratio** : 1:1 (1024x1024)
**Fichier** : `general-texture-cafe-v1.png`

**Prompt** :
```
Perfectly arranged flat lay of roasted coffee beans filling the entire frame uniformly, top-down view, even soft overhead lighting, varying shades of dark brown and mahogany, every bean clearly defined, seamless pattern potential with no obvious center or edges, warm undertone, professional macro food photography, clean and graphic --ar 1:1 --s 100 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### B2. Texture Seamless The

**Usage** : Fond de sections liees au the, pattern CSS repetable
**Ratio** : 1:1 (1024x1024)
**Fichier** : `general-texture-the-v1.png`

**Prompt** :
```
Perfectly arranged flat lay of loose green tea leaves filling the entire frame uniformly, top-down view, even soft overhead lighting, varying shades of green from sage to forest, individual leaf shapes clearly visible some rolled some unfurled, seamless pattern potential with no obvious center or edges, cool green undertone, professional macro photography --ar 1:1 --s 100 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### B3. Lifestyle Cafe - Asset reutilisable

**Usage** : Blog, newsletter, reseaux sociaux, sections diverses
**Ratio** : 4:3 (1000x750)
**Fichier** : `general-lifestyle-cafe-v1.png`

**Prompt** :
```
Person holding a warm handcrafted ceramic mug of fresh black coffee with both hands, only hands and mug visible, wearing a cozy cream-colored knit sweater, warm morning sunlight streaming from the side, visible steam rising gently, shallow depth of field with a blurred cozy Parisian kitchen in background, intimate and inviting hygge atmosphere, warm caramel and cream tones, lifestyle editorial photography --ar 4:3 --s 250 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### B4. Lifestyle The - Asset reutilisable

**Usage** : Blog, newsletter, reseaux sociaux, sections the
**Ratio** : 4:3 (1000x750)
**Fichier** : `general-lifestyle-the-v1.png`

**Prompt** :
```
Serene tea moment, a delicate ceramic cup of pale green tea on a natural wooden surface, a small cast iron teapot beside it, soft natural window light from the left, minimalist Japanese-inspired setting, a single fresh green leaf as decoration, peaceful and contemplative mood, muted sage green and warm wood tones, zen aesthetic, lifestyle photography --ar 4:3 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### B5. Background Abstrait Cafe

**Usage** : Fond de sections sombres, overlays, emails
**Ratio** : 16:9 (1920x1080)
**Fichier** : `bg-abstract-cafe-v1.png`

**Prompt** :
```
Abstract warm-toned background, flowing gradients of caramel brown copper and soft cream, subtle wisps of smoke or steam creating organic movement, soft and diffused with no sharp elements, perfect for text overlay, warm palette reminiscent of freshly roasted coffee, no identifiable objects --ar 16:9 --s 500 --c 15 --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### B6. Background Abstrait The

**Usage** : Fond de sections the, overlays verts
**Ratio** : 16:9 (1920x1080)
**Fichier** : `bg-abstract-the-v1.png`

**Prompt** :
```
Abstract cool-toned background, flowing gradients of sage green soft forest green and warm cream, subtle organic shapes like watercolor washes, soft and diffused with no sharp elements, perfect for text overlay, calming palette reminiscent of a misty tea garden, no identifiable objects --ar 16:9 --s 500 --c 15 --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### B7. Collection Noel (saisonnier)

**Usage** : Banniere saisonniere homepage
**Ratio** : 16:9 (1920x1080)
**Fichier** : `seasonal-noel-v1.png`

**Prompt** :
```
Festive holiday coffee scene, a ceramic mug of spiced latte with a cinnamon stick and star anise floating on top, cozy winter setting with fairy lights bokeh in background, a small kraft gift box tied with twine, warm rich tones of burgundy and gold, pine branch accent, Christmas atmosphere without kitsch, premium artisanal warmth, editorial food photography --ar 16:9 --s 300 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

### B8. Collection Printemps (saisonnier)

**Usage** : Banniere saisonniere
**Ratio** : 16:9 (1920x1080)
**Fichier** : `seasonal-printemps-v1.png`

**Prompt** :
```
Spring tea garden moment, a delicate porcelain cup of fresh green tea surrounded by cherry blossom petals, soft pink and green palette, a small glass vase with a single cherry blossom branch, warm gentle sunlight, light and airy atmosphere, renewal and freshness, Japanese hanami influence, editorial still life photography --ar 16:9 --s 350 --style raw --no text, words, letters, logo, watermark, signature --v 6.1 --q 2
```

---

## RECAPITULATIF PAR PRIORITE

### Priorite HAUTE (indispensables pour le site)

| # | Page | Bloc | Fichier | Ratio | Pixels |
|---|------|------|---------|-------|--------|
| 1 | Accueil | Hero principal | `home-hero-v1.png` | 16:9 | 1920x1080 |
| 2 | Accueil | Card Cafes | `home-cat-cafe-v1.png` | 16:9 | 800x450 |
| 3 | Accueil | Card Thes | `home-cat-the-v1.png` | 16:9 | 800x450 |
| 4 | Accueil | Card Coffrets | `home-cat-coffrets-v1.png` | 16:9 | 800x450 |
| 6 | Histoire | Hero | `histoire-hero-v1.png` | 16:9 | 1920x1080 |
| 8 | Histoire | Transition Ethiopie | `histoire-ethiopie-transition-v1.png` | 16:9 | 1920x1080 |
| 16 | General | Placeholder cafe | `placeholder-cafe-v1.png` | 1:1 | 800x800 |
| 17 | General | Placeholder the | `placeholder-the-v1.png` | 1:1 | 800x800 |

### Priorite MOYENNE (enrichissement visuel)

| # | Page | Bloc | Fichier | Ratio | Pixels |
|---|------|------|---------|-------|--------|
| 5 | Accueil | Storytelling atelier | `home-storytelling-v1.png` | 4:3 | 1000x750 |
| 7 | Histoire | Ch.1 Le Declic | `histoire-ch1-declic-v1.png` | 3:4 | 600x800 |
| 9 | Histoire | Ch.2 La Revelation | `histoire-ch2-revelation-v1.png` | 4:3 | 800x600 |
| 10 | Histoire | Ch.3 L'Epreuve | `histoire-ch3-epreuve-v1.png` | 16:9 | 800x450 |
| 13 | Catalogue | Banner Cafes | `products-banner-cafe-v1.png` | 21:9 | 1920x820 |
| 14 | Catalogue | Banner Thes | `products-banner-the-v1.png` | 21:9 | 1920x820 |

### Priorite BASSE (optionnel, amelioration)

| # | Page | Bloc | Fichier | Ratio | Pixels |
|---|------|------|---------|-------|--------|
| 11 | Produit | Texture cafe | `product-texture-cafe-v1.png` | 16:9 | 1920x600 |
| 12 | Produit | Texture the | `product-texture-the-v1.png` | 16:9 | 1920x600 |
| 15 | Catalogue | Banner Coffrets | `products-banner-coffrets-v1.png` | 21:9 | 1920x820 |

### Assets bonus (reutilisables)

| # | Usage | Fichier | Ratio | Pixels |
|---|-------|---------|-------|--------|
| B1 | Texture cafe | `general-texture-cafe-v1.png` | 1:1 | 1024x1024 |
| B2 | Texture the | `general-texture-the-v1.png` | 1:1 | 1024x1024 |
| B3 | Lifestyle cafe | `general-lifestyle-cafe-v1.png` | 4:3 | 1000x750 |
| B4 | Lifestyle the | `general-lifestyle-the-v1.png` | 4:3 | 1000x750 |
| B5 | Background cafe | `bg-abstract-cafe-v1.png` | 16:9 | 1920x1080 |
| B6 | Background the | `bg-abstract-the-v1.png` | 16:9 | 1920x1080 |
| B7 | Saisonnier Noel | `seasonal-noel-v1.png` | 16:9 | 1920x1080 |
| B8 | Saisonnier Printemps | `seasonal-printemps-v1.png` | 16:9 | 1920x1080 |

---

## WORKFLOW DE GENERATION

### Etape 1 - Generation initiale

1. Copier le prompt dans Midjourney (Discord ou app web)
2. Generer une grille de 4 images
3. Selectionner la meilleure image (U1, U2, U3 ou U4)
4. Si aucune ne convient, relancer avec un `--seed` different ou ajuster le prompt
5. **Commencer par les images HAUTE PRIORITE** : hero accueil, hero histoire, transition Ethiopie, cartes categories, placeholders

### Etape 2 - Upscale et variations

1. Upscaler l'image retenue (Upscale Subtle pour le photoralisme)
2. Si besoin, generer des variations (V1-V4) pour explorer des pistes proches
3. **Pour la coherence visuelle** : noter le `--seed` des images validees et le reutiliser comme point de depart sur d'autres prompts similaires

### Etape 3 - Post-traitement

1. **Recadrage** : Ajuster au ratio exact requis si necessaire
2. **Couleurs** : Verifier la coherence avec la palette (caramel #C4956A, espresso #1A1A1A, copper #B87333)
3. **Compression** : Exporter en WebP pour le web (qualite 85-90%)
4. **Tailles de sortie** :
   - Hero : 1920x1080 (desktop), 750x1334 (mobile crop si necessaire)
   - Cards : 800x450 (16:9) ou 800x800 (1:1)
   - Textures : 1024x1024
   - Bannieres catalogue : 1920x820

### Etape 4 - Integration

1. Placer les images dans `/frontend/public/images/`
2. Mettre a jour les `src` dans les composants concernes
3. Configurer `next/image` avec les bonnes dimensions pour l'optimisation automatique
4. Tester le rendu avec les overlays texte et les gradients CSS du design system
5. Verifier le contraste et la lisibilite du texte sur chaque image

---

## NOTES SUR LA COHERENCE VISUELLE

### Elements visuels recurrents a maintenir entre toutes les images

- **Lumiere** : Toujours naturelle, directionnelle, chaude (golden hour ou lumiere matinale)
- **Surfaces** : Bois vieilli, marbre, lin, cuivre, ceramique artisanale, brique
- **Palette** : Tons caramel/cuivre/espresso pour le cafe, sage/forest/cream pour le the
- **Atmosphere** : Chaleureux mais jamais surcharge. Aere. Chaque image "respire"
- **Grain** : Leger grain photographique (film-like) pour l'authenticite
- **Style** : Kinfolk/Cereal magazine - editorial, epure, intentionnel

### A eviter absolument

- Couleurs froides (bleu, violet) sauf dans les verts du the
- Eclairage artificiel dur (flash, neon)
- Style stock photo generique (sourires forces, mises en scene artificielles)
- Surabondance d'elements dans le cadre
- Texte, logos ou branding dans les images generees
- Style illustration ou digital art (photographie pure uniquement)
- Composition trop centree/symetrique (preferer les compositions editoriales decentrees)

### Distinction cafe vs the

| | Cafe | The |
|--|------|-----|
| **Temperature couleur** | Chaud (ambre, caramel, cuivre) | Plus frais (sage, vert, creme) |
| **Ambiance** | Energique, artisanal, industriel | Zen, meditatif, naturel |
| **Materiaux** | Cuivre, bois brut, brique, lin | Bambou, ceramique, lin, pierre |
| **Lumiere** | Golden hour, warm side light | Diffuse, douce, matinale |
| **Composition** | Plus texturee, plus dense | Plus epuree, plus de negative space |
