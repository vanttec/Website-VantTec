# Design taste

These rules come from Pedro's corrections while building the boat overview page (December 2026). They record his taste, not the conventions of the current site. The site will be rebuilt around the VantTec design system, so the current code is not a reference.

Each rule has a reason. A comment under each rule keeps the date and Pedro's words.

## Working from a reference

- When the user names a reference site, measure it in the browser before building: DOM sizes, computed styles, timings, and videos frame by frame. Copy its proportions, its orientation, and its timing. Before you state how the reference behaves, test it under the same conditions, for example a scroll during its animation, not after.
  Why: the goal is the same flow and style as the reference. Guesses about the reference were wrong, and a test done at the wrong moment gave a wrong answer.
  <!-- 2026-12-16/17: "copy exactly the behaviour and look", "mantengas los tamaños y proporciones que se usan en el de waymo", "you took too long to scroll and scrolled when the animation ended, i opened waymo page for you" -->

- Copy the layout and the motion of a reference, never its brand. Replace its colors and fonts with the VantTec design system (see Color and Typography).
  Why: the site is being rebuilt around the VantTec design system.
  <!-- 2026-12-16: "cambia los colores verdes y azules del branding de waymo por los del branding de vanttec", "No le hagas nada de caso a lo que ya esta en convenciones del sitio web, lo vamos a reinventar" -->

## Process

- When a visual choice is open (a font, an image, a variant), build a temporary swapper or show the options side by side in screenshots, and let the user pick. Remove the swapper after the choice.
  Why: the user decides by seeing the options, not by reading a description of them.
  <!-- 2026-12-16/17: "send me a screenshot of that hero section to see which font fits best", "i want to see both versions with a swapper to help me decide" -->

- For a change to the structure of a page, propose first. Then build one section at a time, and get approval before you start the next one.
  Why: the user steers each section before more work piles up on top of it.
  <!-- 2026-12-17: "a ver, relajate no hagas todo de una", "por ahora vamos por secciones primero" -->

## Color

- Use only the VantTec colors: Dark #01072E, Principal #0165C5, Intern #23447F, Light #1042A2, Neutral #CCEAFF, Neutral #E5E8EF, and White #FEFEFE. Never keep the colors of a reference site.
  Why: the site is being rebuilt around the VantTec design system.
  <!-- 2026-12-16: "usa el system design de vanttec, es decir fonts y colores" -->

- A scan or point cloud changes color from Principal #0165C5 near its center to Neutral #CCEAFF at its edge.
  Why: the difference in color must be easy to see, as on Waymo, but in VantTec colors.
  <!-- 2026-12-16: "que sea como una gradiente desde un azul fuerte hacia un azul claro, (los de vanttec)", "mientras mas al borde mas verde se mira, pero con los colores de vanttec" -->

## Typography

- Headings use Glacial Indifference. All other text uses League Spartan. The navbar shows the real VantTEC logo with its letters, not a typed name.
  Why: the user chose these fonts from the VantTec design system after seeing all of them on the page.
  <!-- 2026-12-17: "for text leage spartan and for headers glacial indifference, also change the logo and VantTEC navbar for the real logo with letters" -->

## Surfaces and images

- Product visuals are photoreal renders of the current boat, with its sponsor stickers and soft shadows. Never use flat 3D models or SVG drawings of the boat.
  Why: the reference looks premium because it uses real images, and the boat looks flat without shadows and stickers.
  <!-- 2026-12-16: "la de waymo se ve mas premium es pq son imagenes en lugar de modelos 3d?", "hacen falta las sombras para que se vea mas premium", "le hacen falta los sticker de patrocinadores" -->

## Spacing and layout

- Content sits in a centered column with symmetric, standard margins. The hero, the overview text, and the video fit comfortably in the first screens.
  Why: for the public, everything must look centered.
  <!-- 2026-12-16: "quiero que haya como margenes o algo asi para que se vea centrado ... para la vista del publico todo deberia quedar como en el centro", "cabe muy comodamente y se ve bien visualmente el overview, el video y el hero" -->

## Motion

- A vehicle starts from rest and accelerates. It pauses where the reference pauses, and it never stops suddenly in the middle of its path.
  Why: it must move like a real vehicle.
  <!-- 2026-12-16: "el carro de waymo si se queda detenido un poco antes de que aparezca el path", "haz que se mueva como el de waymo que agarra aceleracion", "the boat stops moving, make it smooth" -->

- An animated path is one continuous stroke, about as wide as the vehicle, with no visible seam where its color changes.
  Why: it must feel like one line, as on Waymo.
  <!-- 2026-12-16: "se nota que esta partido, se deberia sentir como una sola linea", "make the path from the animation smoother and almost the size of the vehicle just like in waymo". This replaces an earlier request for a path thinner than the vehicle. -->

- A scroll-linked intro plays again when the user scrolls back to the top. A scroll during the intro skips to its end state, and the title then sits lower on the page, as on Waymo.
  Why: this is how the Waymo intro works.
  <!-- 2026-12-16/17: "si vuelvo a hacer un scroll para arriba se vuelve a poner la animacion", "when i scroll and skip the animation hero text doesnt appear right there but beneath" -->

- Content that appears after the hero intro (text, video) appears at once, with no fade and no slide.
  Why: the intro is the only motion, and other motion would compete with it.
  <!-- 2026-12-16/17: "dont add enter animation to the video or the text", "the video also appears but without an animation, it just appears" -->

- A scan or point cloud uses few, small points. Each point keeps moving outward until it reaches the edge of its wave, and it leaves by traveling, not by fading in place. A radar-like sweep leaves 1/6 to 1/8 of its circle fully invisible.
  Why: it must feel like a real scan.
  <!-- 2026-12-16/17: "points move ... the points travel and dissapear", "no se dejan de mover hacia adelante hasta que topan con el borde", "en el circulo de afuera los puntos siempre deben moverse", "reduce por mucho la cantidad de puntos", "haz los puntos mas pequeños", "casi siempre hay 1/6-1/8 del circulo que no se ve" -->

## Interaction

- A video shows as a short, muted, looping clip with no player controls over it. The play button opens the full video in the YouTube player, in a modal that fills almost the whole screen, and the modal closes with a scale and a fade.
  Why: this is how videos work on the Waymo site.
  <!-- 2026-12-16: "make the video autoplay ... without youtube overlay and when you click the play button you open on almost on fullscreen the video with youtube player, when you exit it also adds a big and fade animation" -->
