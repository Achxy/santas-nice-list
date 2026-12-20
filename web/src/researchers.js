// Institution marks identify paper affiliations. They belong to their respective owners.
const logos = {
  "LIX, École Polytechnique": "lix.png", // https://www.lix.polytechnique.fr/wp-content/themes/lix/images/logos/lix/LIX_300ppi.png
  "University College London": "ucl.svg", // https://en.wikipedia.org/wiki/File:UCL_Logo,_plain_background.svg
  "Distributed Lab": "dl.png", // https://github.com/distributed-lab (organisation avatar)
  "University of Chicago": "chicago.png", // https://cs.uchicago.edu/wp-content/uploads/2021/12/cropped-UChicagoShield_faviconArtboard-1-1-192x192.png
  "Amazon Web Services": "aws.svg", // https://aws.amazon.com/ (inline navigation SVG, aws-brand-logo)
  "University of Pennsylvania": "penn.png", // https://www.upenn.edu/themes/custom/penn_global/assets/img/simplified-shield.ico
};

// The portraits are small copies of author profile images, separate from the
// project’s MIT-licensed code. Keep the credit and profile link with each one.
function portrait(name, org, file, source, credit, original) {
  return {
    name,
    org,
    logo: `/assets/research/${logos[org]}`,
    src: `/assets/research/${file}.webp`,
    source,
    credit,
    original,
    license: "No reuse licence stated on the source profile",
  };
}

export const researchers = {
  santa: [
    portrait(
      "Leo Liberti",
      "LIX, École Polytechnique",
      "liberti",
      "https://scholar.google.com/citations?user=6npyGgEAAAAJ",
      "Leo Liberti’s Google Scholar profile",
      "https://scholar.googleusercontent.com/citations?view_op=medium_photo&user=6npyGgEAAAAJ&citpid=2",
    ),
    portrait(
      "Franco Raimondi",
      "University College London",
      "raimondi",
      "https://www.rmnd.net/",
      "Franco Raimondi’s academic profile",
      "https://www.rmnd.net/assets/img/profile.jpg",
    ),
  ],
  zk: [
    portrait(
      "Artem Chystiakov",
      "Distributed Lab",
      "chystiakov",
      "https://github.com/Arvolear",
      "Artem Chystiakov’s GitHub profile",
      "https://avatars.githubusercontent.com/u/47551140?v=4&s=192",
    ),
  ],
  lean: [
    portrait(
      "Bhakti Shah",
      "University of Chicago",
      "shah",
      "https://bhaktishh.github.io/",
      "Bhakti Shah’s academic profile",
      "https://bhaktishh.github.io/me.jpeg",
    ),
  ],
  vgd: [
    portrait(
      "Craig Disselkoen",
      "Amazon Web Services",
      "disselkoen",
      "https://cseweb.ucsd.edu/~cdisselk/",
      "Craig Disselkoen’s UC San Diego profile",
      "https://cseweb.ucsd.edu/~cdisselk/images/disselkoen_july_2020.jpg",
    ),
  ],
  cedar: [
    portrait(
      "Joseph W. Cutler",
      "University of Pennsylvania",
      "cutler",
      "https://cutler.pl/",
      "Joseph W. Cutler’s academic profile",
      "https://cutler.pl/assets/profile.jpg",
    ),
  ],
};
