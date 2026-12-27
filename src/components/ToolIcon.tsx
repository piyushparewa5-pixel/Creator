import {
  BookOpen,
  Briefcase,
  FileText,
  Flame,
  Hash,
  Image,
  Instagram,
  Lightbulb,
  Palette,
  Sparkles,
  Terminal,
  Video,
} from 'lucide-react';

interface ToolIconProps {
  name: string;
  className?: string;
}

export function ToolIcon({ name, className = 'w-5 h-5' }: ToolIconProps) {
  switch (name) {
    case 'Video':
      return <Video className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Instagram':
      return <Instagram className={className} />;
    case 'Lightbulb':
      return <Lightbulb className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Image':
      return <Image className={className} />;
    case 'Hash':
      return <Hash className={className} />;
    case 'FileText':
      return <FileText className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
