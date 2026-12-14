import { useState, useCallback } from 'react';
import updateOrderByToken from '@/utils/updateOrderByToken';
import OrderItems from './OrderItems';
import UIShipping from './UIShipping';
import Wrapper from './Wrapper';
import Header from './Header';

export default function ProcessOrder({
  orderType,
  orders,
  current,
  nextClose,
}) {
  const order = orders[current];
  const total = orders.length;

  const [currentOrder, setCurrentOrder] = useState(order);
  const { token } = currentOrder;
  const items = currentOrder.items || [];
  // Some orders have no shipping metadata (e.g. the label purchase failed in
  // the Snipcart webhook, or the order was edited by hand in Snipcart).
  // Fall back to safe defaults so the popup still opens.
  const rawMetadata = currentOrder.metadata || {};
  const metadata = {
    ...rawMetadata,
    packed: Array.isArray(rawMetadata.packed)
      ? rawMetadata.packed
      : items.map(() => 0),
  };
  const { label_url } = metadata;

  const updateOrder = useCallback(
    async (update) => {
      setCurrentOrder({ ...currentOrder, ...update });
      const { data } = await updateOrderByToken(token, update);
      return data;
    },
    [token, currentOrder]
  );

  const handleNextClose = useCallback(
    (next) => nextClose(currentOrder, next),
    [currentOrder, nextClose]
  );

  const headerProps = {
    currentOrder,
    handleNextClose,
    orderType,
  };

  const orderItemsProps = {
    items,
    metadata,
    updateOrder,
  };

  const uiShippingProps = {
    current,
    orderType,
    total,
    metadata,
    updateOrder,
    label_url,
    handleNextClose,
  };

  return (
    <Wrapper token={token}>
      <Header {...headerProps} />
      <OrderItems {...orderItemsProps} />
      <UIShipping {...uiShippingProps} />
    </Wrapper>
  );
}
