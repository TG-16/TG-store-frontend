import { storeConfig } from '../config/storeConfig';
import { useTheme } from '../context/ThemeContext';

export default function BrandLogo({ size = 40 }) {
  const { theme } = useTheme();
  const src =
    theme === 'dark' ? storeConfig.brandAssets.logoDark : storeConfig.brandAssets.logoLight;

  return (
    <span
      className="brand-logo-frame"
      style={{ width: size, height: size }}
    >
      <img src={src} alt={`${storeConfig.brandName} logo`} />
    </span>
  );
}
