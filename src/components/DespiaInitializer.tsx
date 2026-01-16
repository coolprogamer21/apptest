import { useDespia } from '@/hooks/useDespia';

/**
 * Component that initializes Despia SDK integration
 * Must be rendered inside AuthProvider to access user context
 */
export const DespiaInitializer = () => {
  useDespia();
  return null;
};
