import { Center, Text } from '@react-three/drei';
import { useTranslation } from 'react-i18next';

interface Loader3DProps {
  isLoading?: boolean;
  error?: string | null;
  message?: string;
}

/**
 * Loader3D - 3D loading state and error display
 * Renders in 3D space for consistent UI
 * Shows loading message or error message
 */
export const Loader3D = ({
  isLoading = false,
  error = null,
  message = 'Loading...',
}: Loader3DProps) => {
  const { t } = useTranslation();

  if (!isLoading && !error) {
    return null;
  }

  return (
    <Center>
      {isLoading && !error && (
        <>
          <Text position={[0, 0, 0]} fontSize={0.3} color="#2563eb">
            ⏳
          </Text>
          <Text position={[0, -1.5, 0]} fontSize={0.3} color="#666666">
            {message}
          </Text>
        </>
      )}

      {error && (
        <Text fontSize={0.4} color="#dc2626" maxWidth={3}>
          {t('common.error')}: {error}
        </Text>
      )}
    </Center>
  );
};
