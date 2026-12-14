import {
  DiscordLogo,
  EnvelopeSimple,
  FacebookLogo,
  GameController,
  GithubLogo,
  Globe,
  YoutubeLogo,
} from '@phosphor-icons/react';
import type { ContactIconId } from '../types/portfolio';

interface ContactIconProps {
  icon: ContactIconId;
  size?: number;
  className?: string;
}

export function ContactIcon({ icon, size = 18, className }: ContactIconProps) {
  switch (icon) {
    case 'email':
      return (
        <EnvelopeSimple size={size} weight="duotone" aria-hidden="true" className={className} />
      );
    case 'github':
      return <GithubLogo size={size} weight="duotone" aria-hidden="true" className={className} />;
    case 'itch':
      return (
        <GameController size={size} weight="duotone" aria-hidden="true" className={className} />
      );
    case 'discord':
      return <DiscordLogo size={size} weight="duotone" aria-hidden="true" className={className} />;
    case 'youtube':
      return <YoutubeLogo size={size} weight="duotone" aria-hidden="true" className={className} />;
    case 'facebook':
      return <FacebookLogo size={size} weight="duotone" aria-hidden="true" className={className} />;
    default:
      return <Globe size={size} weight="duotone" aria-hidden="true" className={className} />;
  }
}
