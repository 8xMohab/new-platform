# Self-hosted fonts

These WOFF2 files are downloaded from Google Fonts and served locally from
`/fonts`. All families are licensed under the SIL Open Font License 1.1; the
full license text for each family is in `licenses/`.

| Theme    | Font              | Role                 | Source                                                   |
| -------- | ----------------- | -------------------- | -------------------------------------------------------- |
| Aegis    | Public Sans       | Body and display     | https://fonts.google.com/specimen/Public+Sans            |
| Aegis    | Noto Sans Arabic  | Arabic body/display  | https://fonts.google.com/noto/specimen/Noto+Sans+Arabic  |
| Lumière  | Playfair Display  | Display and headings | https://fonts.google.com/specimen/Playfair+Display       |
| Lumière  | Manrope           | Body                 | https://fonts.google.com/specimen/Manrope                |
| Lumière  | Noto Naskh Arabic | Arabic display       | https://fonts.google.com/noto/specimen/Noto+Naskh+Arabic |
| Monolith | Chakra Petch      | Body and display     | https://fonts.google.com/specimen/Chakra+Petch           |
| Monolith | Reem Kufi         | Arabic body/display  | https://fonts.google.com/specimen/Reem+Kufi              |

`Noto Sans Arabic` is shared by Aegis and Lumière as the Arabic body fallback.
Latin subsets (`latin`, `latin-ext`) and Arabic subsets are declared in
`app/assets/css/fonts.css` with their original Google Fonts unicode ranges.
