'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { redirect, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { IoCheckmark } from 'react-icons/io5';

import { SexyBoarder } from '@/components/sexy-boarder';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getSessionUser } from '@/features/account/controllers/get-session';
import { balanceService } from '@/libs/api-service';
import { getURL } from '@/utils/get-url';
import { User } from '@supabase/supabase-js';

import { priceMetadataSchema } from '../models/price-metadata';
import { PriceCardVariant, productMetadataSchema } from '../models/product-metadata';
import { BillingInterval, Price, ProductWithPrices } from '../types';

export function PricingCard({
  product,
  price,
  user,
  createCheckoutAction,
}: {
  product: ProductWithPrices;
  price?: Price;
  user: User | null;
  createCheckoutAction?: ({ price }: { price: Price }) => void;
}) {
  const router = useRouter();
  const [billingInterval, setBillingInterval] = useState<BillingInterval>(
    price ? (price.interval as BillingInterval) : 'month'
  );
  const [trialStatus, setTrialStatus] = useState(true);
  const [loading, setLoading] =  useState(false);
  const t = useTranslations();
  // Determine the price to render
  const currentPrice = useMemo(() => {
    // If price is passed in we use that one. This is used on the account page when showing the user their current subscription.
    if (price) return price;

    // If no price provided we need to find the right one to render for the product.
    // First check if the product has a price - in the case of our enterprise product, no price is included.
    // We'll return null and handle that case when rendering.
    if (product.prices.length === 0) return null;

    // Next determine if the product is a one time purchase - in these cases it will only have a single price.
    if (product.prices.length === 1) return product.prices[0];

    // Lastly we can assume the product is a subscription one with a month and year price, so we get the price according to the select billingInterval
    return product.prices.find((price) => priceMetadataSchema.parse(price.metadata)?.current);
  }, [billingInterval, price, product.prices]);

  useEffect(() => {
    async function init() {
      setLoading(true);
      if (user) {
        const statusData = await balanceService.getTrialStatus(user.id);
        setTrialStatus(statusData.data.trialStatus);
      } else {
        setTrialStatus(true);
      }
      setLoading(false);
    }

    init();
  }, []);

  const monthPrice = product.prices.find((price) => price.interval === 'month')?.unit_amount;
  const yearPrice = product.prices.find((price) => price.interval === 'year')?.unit_amount;
  const isBillingIntervalYearly = billingInterval === 'year';
  const metadata = productMetadataSchema.parse(product.metadata);
  const buttonVariantMap = {
    basic: 'default',
    pro: 'sexy',
    hobby: 'orange',
  } as const;

  function handleBillingIntervalChange(billingInterval: BillingInterval) {
    setBillingInterval(billingInterval);
  }

  async function onTrialPlanHandle() {
    if (!user) {
      return redirect(`${getURL()}/signup`);
    }

    balanceService.setTrialStatus(user.id).then(() => router.push('/create'));
  }

  return (
    <WithSexyBorder variant={metadata.priceCardVariant} className='w-full flex-1'>
      <div className='flex w-full flex-col rounded-md border border-zinc-800 bg-black p-4 lg:p-8'>
        <div className='p-4'>
          <div className='mb-1 text-center font-alt text-xl font-bold'>{product.name}</div>
          <div className='flex justify-center gap-0.5 text-zinc-400'>
            {currentPrice && (
              <span className='font-semibold'>
                {Number(currentPrice.unit_amount) / 100} {currentPrice.currency}
              </span>
            )}
            {/* <span>{product.prices}</span> */}
            {/* <span className='font-semibold'>
              {yearPrice && isBillingIntervalYearly
                ? '$' + yearPrice / 100
                : monthPrice
                ? '$' + monthPrice / 100
                : 'One time'}
            </span>
            <span>{yearPrice && isBillingIntervalYearly ? '/year' : monthPrice ? '/month' : null}</span> */}
          </div>
        </div>

        {/* {!Boolean(price) && product.prices.length > 1 && <PricingSwitch onChange={handleBillingIntervalChange} />} */}

        <div className='m-auto flex w-fit flex-1 flex-col gap-2 px-8 py-4'>
          {/* {metadata.generatedImages === 'enterprise' && <CheckItem text={`1 Story book`} />}
          {metadata.generatedImages !== 'enterprise' && (
            <CheckItem text={`1 chance to create another book with same information if you are not satisfied with first one. 🥰Generate ${metadata.generatedImages} banner images`} />
            // <CheckItem text={`Generate ${metadata.generatedImages} banner images`} />
          )}
          {<CheckItem text={`${metadata.imageEditor} image editing features`} />}
          {<CheckItem text={`${metadata.supportLevel} support`} />} */}
          <CheckItem text={`${metadata.credit_count} ${t('pricingPage.bullets.personalizedBook')}`} />
          <CheckItem
            text={`${
              metadata.story_length === 'basic'
                ? t('pricingPage.bullets.upTo10Pages')
                : t('pricingPage.bullets.upTo20Pages')
            }`}
          />
          {metadata.priceCardVariant === 'pro' && <CheckItem text={t('pricingPage.bullets.moreTextPerPage')} />}
          {metadata.priceCardVariant === 'pro' && (
            <CheckItem text={t('pricingPage.bullets.premiumCover')} />
          )}
          {metadata.multi_language === 'on' && <CheckItem text={t('pricingPage.bullets.booksInYourLanguage')} />}
        </div>

        {createCheckoutAction && (
          <div className='py-4'>
            {currentPrice && (
              <Button
                variant={buttonVariantMap[metadata.priceCardVariant]}
                className='w-full'
                onClick={() => createCheckoutAction({ price: currentPrice })}
              >
                {t('pricingPage.cta')}
              </Button>
            )}
            {!currentPrice && (
              <Button variant='outline' className='w-full' onClick={onTrialPlanHandle} disabled={loading || !trialStatus}>
                {loading ?  `${t('pricingPage.loading')}` : trialStatus ? t('pricingPage.tryWithFreeCredit') : `🥰 ${t('pricingPage.youAlreadyWithUs')}`}
              </Button>
            )}
          </div>
        )}
      </div>
    </WithSexyBorder>
  );
}

function CheckItem({ text }: { text: string }) {
  return (
    <div className='flex items-center gap-2'>
      <IoCheckmark className='my-auto flex-shrink-0 text-slate-500' />
      <div className='text-sm font-medium text-white first-letter:capitalize'>{text}</div>
    </div>
  );
}

export function WithSexyBorder({
  variant,
  className,
  children,
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant: PriceCardVariant }) {
  if (variant === 'pro') {
    return (
      <SexyBoarder className={className} offset={100}>
        {children}
      </SexyBoarder>
    );
  } else {
    return <div className={className}>{children}</div>;
  }
}

function PricingSwitch({ onChange }: { onChange: (value: BillingInterval) => void }) {
  const t = useTranslations();
  return (
    <Tabs
      defaultValue='month'
      className='flex items-center'
      onValueChange={(newBillingInterval) => onChange(newBillingInterval as BillingInterval)}
    >
      <TabsList className='m-auto'>
        <TabsTrigger value='month' className='capitalize'>{t('pricingPage.monthly')}</TabsTrigger>
        <TabsTrigger value='year' className='capitalize'>{t('pricingPage.yearly')}</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
