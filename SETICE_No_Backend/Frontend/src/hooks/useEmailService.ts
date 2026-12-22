import { useState } from 'react';
import toast from 'react-hot-toast';

interface EmailCredentials {
  email: string;
  password: string;
  nom: string;
  prenom: string;
}

/**
 * Version démo : aucun e-mail n'est envoyé (pas d'EmailJS, pas de clé requise).
 * Les identifiants générés sont affichés à l'écran pour pouvoir se connecter
 * tout de suite avec le compte créé. La version avec backend
 * (SETICE_With_Backend) utilise src/services/emailService.ts.
 */
export const useEmailService = () => {
  const [isLoading, setIsLoading] = useState(false);

  const sendCredentials = async (credentials: EmailCredentials): Promise<boolean> => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      toast.success(
        `Mode démo : aucun e-mail envoyé.\nIdentifiants de ${credentials.prenom} ${credentials.nom} :\n${credentials.email}\nMot de passe : ${credentials.password}`,
        { duration: 15000, style: { whiteSpace: 'pre-line' } },
      );
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  const testEmailService = async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      toast.success("Mode démo : l'envoi d'e-mails est simulé.");
      return true;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    sendCredentials,
    testEmailService,
    isLoading
  };
};
