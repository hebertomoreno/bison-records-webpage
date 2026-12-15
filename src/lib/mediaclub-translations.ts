import type { Locale } from "./translations";

const strings = {
  en: {
    home: "Home",
    articles: "Articles",
    about: "About",
    projectOf: "A Bison Records project",
    tagline: "Movies, shows, books and records worth talking about, one at a time.",
    readArticles: "Browse the articles",
    latest: "More recent articles",
    allArticles: "All articles",
    allArticlesArrow: "All articles →",
    featured: "Featured",
    browse: "Browse by category",
    all: "All",
    nothingYet: "Nothing here yet",
    latestIn: "Latest",
    empty: "The first article is on its way — check back soon.",
    emptyList: "No articles here yet — check back soon.",
    categories: {
      "movies-tv": "Movies and TV",
      games: "Games",
      books: "Books",
      other: "Other stuff",
    },
    posted: (date: string, author?: string) => `Posted on ${date}${author ? ` by ${author}` : ""}`,
    readOne: "Read the article →",
    backToAll: "← All articles",
    aboutTitle: "About the club",
    about1:
      "Bison Media Club is where the people behind Bison Records write about the movies, shows and other things they can't stop thinking about — new releases, old favorites and the odd rewatch. No scores, no hot takes for their own sake: just honest notes on what it did to us.",
    about2Pre: "Have something you think we should watch, read or hear?",
    about2Link: "Tell us",
    description: "Reviews and notes on movies and more from the people behind Bison Records.",
  },
  es: {
    home: "Inicio",
    articles: "Artículos",
    about: "Acerca de",
    projectOf: "Un proyecto de Bison Records",
    tagline: "Películas, series, libros y discos de los que vale la pena hablar, uno a uno.",
    readArticles: "Explorar los artículos",
    latest: "Artículos recientes",
    allArticles: "Todos los artículos",
    allArticlesArrow: "Todos los artículos →",
    featured: "Destacado",
    browse: "Explorar por categoría",
    all: "Todo",
    nothingYet: "Aún no hay nada aquí",
    latestIn: "Lo último",
    empty: "El primer artículo viene en camino — vuelve pronto.",
    emptyList: "Aún no hay artículos aquí — vuelve pronto.",
    categories: {
      "movies-tv": "Películas y TV",
      games: "Juegos",
      books: "Libros",
      other: "Otras cosas",
    },
    posted: (date: string, author?: string) => `Publicado el ${date}${author ? ` por ${author}` : ""}`,
    readOne: "Leer el artículo →",
    backToAll: "← Todos los artículos",
    aboutTitle: "Acerca del club",
    about1:
      "Bison Media Club es donde las personas detrás de Bison Records escriben sobre las películas, series y otras cosas en las que no dejan de pensar: estrenos, favoritas de siempre y alguna que otra revisión. Sin calificaciones ni opiniones polémicas porque sí: solo notas honestas sobre lo que nos hizo sentir.",
    about2Pre: "¿Hay algo que crees que deberíamos ver, leer o escuchar?",
    about2Link: "Cuéntanos",
    description: "Reseñas y notas sobre cine y más de las personas detrás de Bison Records.",
  },
};

export function formatDate(date: string, locale: Locale) {
  // Post dates are date-only ("2026-12-15"), which JS reads as UTC midnight; format in UTC so they don't shift a day.
  return new Date(date).toLocaleDateString(locale === "es" ? "es-MX" : "en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function mc(locale: Locale) {
  return strings[locale];
}
