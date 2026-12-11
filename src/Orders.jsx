import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import Order from './Order';
import './Orders.css';
import { useStateValue } from './StateProvider';
function Orders() {
  const [{ basket, user }, dispatch] = useStateValue();

  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return undefined;
    }

    const ordersRef = collection(db, 'users', user.uid, 'orders');
    const ordersQuery = query(ordersRef, orderBy('created', 'desc'));

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(snapshot.docs.map((document) => ({
          id: document.id,
          data: document.data(),
        })));
      },
      (error) => {
        console.error('Could not load orders:', error);
      }
    );

    return unsubscribe;
  }, [user]);
  return (
    <div className="orders">
      <h1>Your Orders</h1>
      <div className="orders__order">
        {orders?.map((order) => (
          <Order key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}

export default Orders;
