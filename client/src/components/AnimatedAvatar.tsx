import avatarQuestion from "@/assets/avatar-question.png";
import avatarPointing from "@/assets/avatar-pointing.png";
import avatarProfessional from "@/assets/avatar-default.png";

interface AnimatedAvatarProps {
  pose?: 'question' | 'pointing' | 'professional';
  className?: string;
}

export default function AnimatedAvatar({ pose = 'pointing', className = "" }: AnimatedAvatarProps) {
  const getAvatarSrc = () => {
    switch (pose) {
      case 'question':
        return avatarQuestion;
      case 'pointing':
        return avatarPointing;
      case 'professional':
        return avatarProfessional;
      default:
        return avatarPointing;
    }
  };

  const getAltText = () => {
    switch (pose) {
      case 'question':
        return "Financial AI Assistant - Asking questions";
      case 'pointing':
        return "Financial AI Assistant - Pointing to solutions";
      case 'professional':
        return "Financial AI Assistant - Professional stance";
      default:
        return "Financial AI Assistant";
    }
  };

  return (
    <div className={`avatar-container-single ${className}`}>
      <img 
        src={getAvatarSrc()} 
        alt={getAltText()} 
        className="avatar-single"
      />
    </div>
  );
}