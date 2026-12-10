import React from "react";
import { useTranslation } from "react-i18next";
import SocialLink from "../commons/SocialLink";
import { FaLinkedin, FaInstagram, FaFacebook, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import styles from "./Contact.module.css";
import { useSiteSettings } from "../../data/SiteSettingsContext";

const Contact: React.FC = () => {
  const { t } = useTranslation();
  const settings = useSiteSettings();

  const copyEmailToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(settings.email);
      alert("Email copied")
    } catch (error) {
      console.error("Failed to copy: ", error);
    }
  };

  return (
    <>
      <div className="flex w-full items-center px-4 pb-4">
        <div className="flex-grow border-t border-gray-300"></div>
        <h2 className="px-4 text-center text-[25px] md:text-[30px] whitespace-nowrap">{t("header.contact")}</h2>
        <div className="flex-grow border-t border-gray-300"></div>
      </div>
      <div className={styles.contactContainer}>
        <div className={styles.contactItem} onClick={copyEmailToClipboard}>
            <FaEnvelope size={20} />
          <span>{settings.email}</span>
        </div>

        <div className={styles.contactItem}>
          <FaMapMarkerAlt size={20} />
          <span className={styles.contactLocation} onClick={() => window.open(settings.locationTwoUrl, "_blank")}>{settings.locationTwo}</span>
          <span className={styles.contactSpace}>{"   |   "}</span>
          <span className={styles.contactLocation} onClick={() => window.open(settings.locationOneUrl, "_blank")}>{settings.locationOne}</span>
        </div>

        <div
          className="relative flex h-[30vh] items-center justify-center overflow-hidden bg-cover bg-center md:h-[34vh]"
        >
          <img
            src={settings.heartImage}
            alt="Floating Center Image"
            className="object-contain heart-beat"
          />
        </div>

        <div className={styles.socialLinks}>
          {settings.socialLinks.map((link) => {
            const label = link.label.toLowerCase();
            const icon = label.includes("linkedin")
              ? <FaLinkedin size={30} />
              : label.includes("instagram")
                ? <FaInstagram size={30} />
                : label.includes("facebook")
                  ? <FaFacebook size={30} />
                  : <FaEnvelope size={30} />;

            return <SocialLink key={link.label} href={link.url} icon={icon} label={link.label} />;
          })}
        </div>


      </div>
      <div className={styles.footer}>
        &copy; {new Date().getFullYear()} Xesco Mercé. {t("footer.rights")}
      </div>
    </>
  );
};

export default Contact;
