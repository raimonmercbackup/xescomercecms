import React from "react";
import { useTranslation } from "react-i18next";
import Text from "../commons/Text"; 
import { CV_NAME } from "../../constants";
import { useSiteSettings } from "../../data/SiteSettingsContext";


const About: React.FC = () => {
  const { t } = useTranslation();
  const settings = useSiteSettings();

  function handelClick() {
    if (!settings.cvFile) return;
    const a = document.createElement("a");
    a.href = settings.cvFile;
    a.download = settings.cvFile.split("/").pop() || CV_NAME;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <>
      <div className="flex w-full items-center px-4 pb-8">
        <div className="flex-grow border-t border-gray-300"></div>
        <h2 className="px-4 text-center text-[25px] md:text-[30px] whitespace-nowrap">{t("header.about")}</h2>
        <div className="flex-grow border-t border-gray-300"></div>
      </div>
      <div className="flex justify-center px-4">
        <div className="max-w-[1000px] leading-7 md:leading-8">
          <div className="mb-4 md:float-right md:mb-2 md:ml-5 md:w-[48%]">
            <img
              src={settings.aboutImage}
              alt="Xesco Mercé"
              className="block h-auto w-full rounded-sm shadow-sm ring-1 ring-black/10"
            />
          </div>
          <Text id={"about.description"}/>
          <div className="flex justify-center mt-6">
            <button
              onClick={handelClick}
              disabled={!settings.cvFile}
              className="rounded bg-[#dedde2] px-6 py-2 font-mono text-black transition hover:bg-[#bebdc2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
            >
              {t("header.cv")}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default About;