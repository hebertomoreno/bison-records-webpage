const BIO = {
  en: "Nikolas Murdock is the music project of Heberto Moreno, a singer-songwriter, multi-instrumentalist and producer from Sonora, based in Guadalajara. He runs Bison Records and writes for Bison Media Club.",
  es: "Nikolas Murdock es el proyecto musical de Heberto Moreno, cantautor, multi-instrumentista y productor originario de Sonora, radicado en Guadalajara. Dirige Bison Records y escribe para Bison Media Club.",
};

// Only Nikolas's posts get his bio; other authors show nothing until they have one.
export default function AuthorBio({ author, locale }: { author: string; locale: string }) {
  if (author !== "Nikolas Murdock") return null;
  return (
    <aside className="author-bio">
      <img
        src="https://wcmkzak0auav8rzo.public.blob.vercel-storage.com/images/NikolasMurdockImage.jpg"
        alt="Nikolas Murdock"
        className="author-bio__photo"
      />
      <div>
        <a href="https://nikolasmurdock.com" className="author-bio__name">Nikolas Murdock</a>
        <p>{locale === "es" ? BIO.es : BIO.en}</p>
      </div>
    </aside>
  );
}
