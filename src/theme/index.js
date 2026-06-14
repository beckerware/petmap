// ============================================
// PetMap - Tema Global (Design System)
// Paleta de cores pet-friendly, espaçamentos e tipografia.
// Tons suaves e modernos: verde-menta, azul-celeste, bege e pastéis.
// ============================================

export const theme = {
  colors: {
    // Cores principais — tons naturais e acolhedores
    primary: '#3AAFA9',         // Verde-menta principal
    primaryDark: '#2B7A78',     // Verde escuro para headers
    primaryLight: '#DEF2F1',    // Verde clarinho para backgrounds sutis
    secondary: '#F5A623',       // Dourado quente para destaques
    accent: '#FF6B6B',          // Coral suave para ações importantes

    // Backgrounds — jamais branco puro
    background: '#F4F6F8',      // Cinza-azulado muito claro
    card: '#FFFFFF',            // Branco para cards (com sombra)
    cardShadow: 'rgba(43,122,120,0.08)',
    surface: '#EFF3F6',         // Superfície alternativa

    // Textos
    text: '#1A2138',            // Azul-escuro profundo (mais elegante que preto)
    textSecondary: '#5A6478',   // Cinza-azulado para texto secundário
    textLight: '#A0AAB8',       // Cinza claro para placeholders

    // Status dos animais — cores vibrantes mas harmoniosas
    available: '#27AE60',       // Verde esmeralda — "Disponível"
    adopted: '#3498DB',         // Azul céu — "Adotado"
    rescued: '#F39C12',         // Âmbar — "Resgatado"
    tutorFound: '#8E44AD',      // Roxo — "Tutor Encontrado"

    // UI
    border: '#E1E8EE',          // Borda suave azulada
    white: '#FFFFFF',
    black: '#1A2138',
    overlay: 'rgba(26,33,56,0.5)',
    danger: '#E74C3C',          // Vermelho para ações destrutivas
    success: '#27AE60',
    inputBg: '#F0F4F8',         // Fundo suave para inputs
    headerGradientStart: '#3AAFA9',
    headerGradientEnd: '#2B7A78',
  },

  // Espaçamentos padronizados
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  // Bordas arredondadas
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    full: 999,
  },

  // Sombras mais refinadas
  shadow: {
    light: {
      shadowColor: '#2B7A78',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    medium: {
      shadowColor: '#2B7A78',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.10,
      shadowRadius: 16,
      elevation: 5,
    },
    strong: {
      shadowColor: '#1A2138',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 24,
      elevation: 8,
    },
  },

  // Tamanhos de fonte
  fontSize: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    title: 34,
    hero: 40,
  },
};
