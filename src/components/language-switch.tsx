'use client';

import {useSearchParams} from 'next/navigation';
import {useLocale} from 'next-intl';

import {Select, SelectContent, SelectItem,SelectTrigger, SelectValue} from '@/components/ui/select';
import {usePathname, useRouter} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';

export function LangSwitchDropdown() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const query = Object.fromEntries(search.entries());

  const onChange = (lc: string) => {
    router.replace({pathname, query}, {locale: lc});
  };

  return (
    <div className="inline-flex items-center gap-2">
      <Select defaultValue={locale} onValueChange={onChange}>
        <SelectTrigger className="w-[120px]" aria-label="Change language">
          <SelectValue placeholder={locale.toUpperCase()} />
        </SelectTrigger>
        <SelectContent align="end">
          {routing.locales.map(lc => (
            <SelectItem key={lc} value={lc}>
              {lc.toUpperCase()}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
