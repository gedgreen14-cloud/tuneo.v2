/**
 * Police Inter : gratuite, libre de droits, visuellement proche de SF Pro
 * (police système iOS) sans en être une copie. Portage de Type.kt.
 *
 * Les fichiers .ttf correspondants doivent être placés dans
 * assets/fonts/ et liés via react-native.config.js (voir README_SETUP.md).
 */
export const fonts = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
};

/** Styles de texte prêts à l'emploi, équivalents des rôles Typography Material3 utilisés. */
export const textStyles = {
  displayLarge: { fontFamily: fonts.bold, fontSize: 34 },
  headlineLarge: { fontFamily: fonts.bold, fontSize: 28 },
  headlineMedium: { fontFamily: fonts.semiBold, fontSize: 22 },
  titleLarge: { fontFamily: fonts.semiBold, fontSize: 18 },
  titleMedium: { fontFamily: fonts.medium, fontSize: 16 },
  bodyLarge: { fontFamily: fonts.regular, fontSize: 16 },
  bodyMedium: { fontFamily: fonts.regular, fontSize: 14 },
  labelLarge: { fontFamily: fonts.medium, fontSize: 14 },
};
