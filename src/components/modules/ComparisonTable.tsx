/**
 * Comparison Table Component
 * One row per product: image, name, best-for, key points and an Amazon button.
 * Desktop = table, mobile = cards. Price and rating are optional and only
 * shown when set, so there is no empty "Rating: N/A" row.
 */

import Image from 'next/image';
import type { FC } from 'react';
import { StarRating } from '@/components/ui/StarRating';
import { urlForImage } from '@/lib/sanity/client/utils';
import { generateAmazonLink } from '@/utils/amazonLinks';

interface ImageAsset {
  _ref: string;
  _type: string;
}

interface ComparisonProduct {
  name: string;
  image?: {
    asset: ImageAsset;
    alt?: string;
  };
  asin: string;
  price?: string;
  rating?: number;
  bestFor?: string;
  badge?: string;
  features?: string[];
  amazonRegion?: string;
}

interface ComparisonTableProps {
  title?: string;
  products: ComparisonProduct[];
}

const BUTTON_TEXT = 'Check Price on Amazon';
const BUTTON_CLASS =
  'inline-flex items-center justify-center whitespace-nowrap px-3 py-1.5 text-sm bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-bold rounded-md shadow-sm hover:shadow-md transition-all';

const AmazonButton: FC<{ product: ComparisonProduct; block?: boolean }> = ({
  product,
  block,
}) => (
  <a
    href={generateAmazonLink(product.asin, product.amazonRegion || 'com')}
    target="_blank"
    rel="noopener noreferrer nofollow sponsored"
    className={`${BUTTON_CLASS}${block ? ' w-full' : ''}`}
    aria-label={`${BUTTON_TEXT}: ${product.name}`}
  >
    {block ? BUTTON_TEXT : 'Check Price'}
  </a>
);

const Badge: FC<{ text: string }> = ({ text }) => (
  <span className="inline-block mb-1 rounded-full bg-pink-100 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-pink-700">
    {text}
  </span>
);

const Thumb: FC<{ product: ComparisonProduct; size: number }> = ({
  product,
  size,
}) => {
  if (!product.image) return null;
  const src = urlForImage(product.image)?.width(size * 2).height(size * 2).url();
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={product.image.alt || product.name}
      width={size}
      height={size}
      className="object-contain rounded-lg shrink-0"
    />
  );
};

const Features: FC<{ items?: string[]; className?: string }> = ({
  items,
  className = 'text-sm',
}) =>
  items && items.length > 0 ? (
    <ul className={`space-y-1 ${className}`}>
      {items.map((feature) => (
        <li key={feature} className="flex items-start gap-2">
          <span className="text-green-500 mt-0.5" aria-hidden="true">
            ✓
          </span>
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  ) : null;

export const ComparisonTable: FC<ComparisonTableProps> = ({
  title = 'Product Comparison',
  products,
}) => {
  if (!products || products.length === 0) {
    return null;
  }

  const hasBestFor = products.some((p) => p.bestFor);
  const hasFeatures = products.some((p) => p.features && p.features.length > 0);

  return (
    <div className="my-8">
      <h3 className="text-2xl font-bold mb-6 text-gray-900">{title}</h3>

      {/* Desktop table: one row per product */}
      <div className="hidden md:block overflow-x-auto rounded-lg shadow-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="bg-gray-100 text-sm text-gray-700">
              <th scope="col" className="px-4 py-3 font-bold">
                Product
              </th>
              {hasBestFor && (
                <th scope="col" className="px-4 py-3 font-bold">
                  Best for
                </th>
              )}
              {hasFeatures && (
                <th scope="col" className="px-4 py-3 font-bold">
                  Key points
                </th>
              )}
              <th scope="col" className="w-px px-4 py-3 font-bold text-center">
                Buy
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.asin}
                className="border-t border-gray-200 align-middle"
              >
                <td className="px-4 py-4">
                  <div className="flex items-center gap-4">
                    <Thumb product={product} size={72} />
                    <div>
                      {product.badge && <Badge text={product.badge} />}
                      <div className="font-bold text-gray-900">
                        {product.name}
                      </div>
                      {product.price && (
                        <div className="text-sm font-semibold text-green-600">
                          {product.price}
                        </div>
                      )}
                      {product.rating ? (
                        <StarRating
                          rating={product.rating}
                          showNumber={false}
                        />
                      ) : null}
                    </div>
                  </div>
                </td>
                {hasBestFor && (
                  <td className="px-4 py-4 text-sm font-semibold text-gray-800 max-w-[180px]">
                    {product.bestFor || '-'}
                  </td>
                )}
                {hasFeatures && (
                  <td className="px-4 py-4 text-gray-700">
                    <Features items={product.features} />
                  </td>
                )}
                <td className="w-px px-4 py-4 text-center">
                  <AmazonButton product={product} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-4">
        {products.map((product) => (
          <div
            key={product.asin}
            className="border-2 border-gray-200 rounded-lg p-4 bg-white shadow-md"
          >
            <div className="flex items-center gap-3 mb-3">
              <Thumb product={product} size={72} />
              <div>
                {product.badge && <Badge text={product.badge} />}
                <h4 className="text-lg font-bold text-gray-900 leading-snug">
                  {product.name}
                </h4>
                {product.price && (
                  <div className="text-sm font-semibold text-green-600">
                    {product.price}
                  </div>
                )}
                {product.rating ? (
                  <StarRating rating={product.rating} showNumber={false} />
                ) : null}
              </div>
            </div>
            {product.bestFor && (
              <p className="mb-3 text-sm text-gray-800">
                <span className="font-bold">Best for:</span> {product.bestFor}
              </p>
            )}
            <div className="mb-4 text-gray-700">
              <Features items={product.features} />
            </div>
            <AmazonButton product={product} block />
          </div>
        ))}
      </div>
    </div>
  );
};
