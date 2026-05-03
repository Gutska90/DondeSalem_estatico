import { useEffect } from 'react';
import type { CatalogStockInfo } from '../../data/catalog-stock';
import { syncCartWithCatalog } from '../../lib/cart-store';

export default function CartSync({
	productStock,
	singleStock,
}: {
	productStock: Record<string, CatalogStockInfo>;
	singleStock: Record<string, CatalogStockInfo>;
}) {
	useEffect(() => {
		syncCartWithCatalog(productStock, singleStock);
	}, [productStock, singleStock]);
	return null;
}
