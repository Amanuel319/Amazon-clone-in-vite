import React, { useState, useEffect } from 'react';
import { Link, useHistory } from 'react-router-dom';
import CheckoutProduct from './CheckoutProduct';
import './Payment.css';
import { useStateValue } from './StateProvider';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import CurrencyFormat from 'react-currency-format';
import axios from './axios';
import { db } from './firebase';
import { doc, setDoc } from 'firebase/firestore';

function Payment() {
  const [{ basket, user }, dispatch] = useStateValue();

  const history = useHistory();

  const getBasketTotal = (basket) =>
    basket?.reduce((amount, item) => item.price + amount, 0);

  const stripe = useStripe();
  const elements = useElements();

  const [error, setError] = useState(null);
  const [disabled, setDisabled] = useState(true);

  const [succeeded, setSucceeded] = useState(false);
  const [processing, setProcessing] = useState('');

  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    let cancelled = false;

    const getClientSecret = async () => {
      try {
        if (!import.meta.env.VITE_API_BASE_URL) {
          throw new Error('Payment backend is not configured yet. Set VITE_API_BASE_URL after deploying the Firebase payment function.');
        }
        const response = await axios.post(
          `/payments/create?total=${Math.round(getBasketTotal(basket) * 100)}`
        );
        if (!cancelled) setClientSecret(response.data.clientSecret);
      } catch (requestError) {
        if (!cancelled) setError(requestError.message);
      }
    };

    if (basket.length > 0) getClientSecret();
    return () => { cancelled = true; };
  }, [basket]);



  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements || !clientSecret || !user) {
      setError('Please sign in and make sure the payment service is configured.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      const paymentIntent = result.paymentIntent;
      if (paymentIntent.status !== 'succeeded') {
        throw new Error('Payment was not completed.');
      }

      await setDoc(
        doc(db, 'users', user.uid, 'orders', paymentIntent.id),
        {
          basket,
          amount: paymentIntent.amount,
          created: paymentIntent.created,
        }
      );

      setSucceeded(true);
      dispatch({ type: 'EMPTY_BASKET' });
      history.replace('/orders');
    } catch (paymentError) {
      setError(paymentError.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleChange = (event) => {
    setDisabled(event.empty);
    setError(event.error ? event.error.message : '');
  };

  return (
    <div className="payment">
      <div className="payment__container">
        <h1>
          Checkout (<Link to="/checkout">{basket?.length} items</Link>)
        </h1>
        <div className="payment__section">
          <div className="payment__title">
            <h3>Delivery Address</h3>
          </div>
          <div className="payment__address">
            <p>{user?.email}</p>
            <p>123 React Lane</p>
            <p>Chicago, IL</p>
          </div>
        </div>
        <div className="payment__section">
          <div className="payment__title">
            <h3>Review items and delivery</h3>
          </div>
          <div className="payment__items">
            {basket.map((item) => (
              <CheckoutProduct
                key={item.id}
                id={item.id}
                title={item.title}
                image={item.image}
                price={item.price}
                rating={item.rating}
              />
            ))}
          </div>
        </div>
        <div className="payment__section">
          <div className="payment__title">
            <h3>Payment Method</h3>
          </div>
          <div className="payment__details">
            <form onSubmit={handleSubmit}>
              <CardElement onChange={handleChange} />
              <div className="payment__priceContainer">
                <CurrencyFormat
                  renderText={(value) => <h3>Order Total: {value}</h3>}
                  decimalScale={2}
                  value={getBasketTotal(basket)}
                  displayType={'text'}
                  thousandSeparator={true}
                  prefix={'$'}
                />
                <button disabled={processing || disabled || succeeded || !stripe || !clientSecret || !user}>
                  <span>{processing ? <p>Processing</p> : 'Buy Now'}</span>
                </button>
              </div>
              {error && <div>{error}</div>}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Payment;
