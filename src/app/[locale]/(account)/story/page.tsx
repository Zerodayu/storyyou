import { useTranslations } from "next-intl";

export default function StoryPage() {
  const t = useTranslations();
  return (
    <div className='mt-[80px] flex items-center justify-center text-center text-3xl text-neutral-700'>
      {t('storyPage.poweredBy')}
    </div>
  );
}
