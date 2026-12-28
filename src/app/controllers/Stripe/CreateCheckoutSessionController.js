/* stripe é a comunicação com o
backend para ter a
verificação do pagamento do cliente 

para nao existir alteração pelo frontend .*/

import Stripe from "stripe";
import * as Yup from "yup";
import "dotenv/config";

// CONEXÃO COM A STRIPE
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// calcula o valor total do pedido
const calculateOrderAmount = (items) => {
  const total = items.reduce((acc, current) => {
    return current.price * current.quantity + acc;
  }, 0);

  return Math.round(total);
};

class CreateCheckoutSessionController {
  // verifica as informações dos produtos
  async store(request, response) {
    const schema = Yup.object().shape({
      products: Yup.array()
        .required()
        .of(
          Yup.object().shape({
            id: Yup.number().required(),
            quantity: Yup.number().required(),
            price: Yup.number().required(),
          }),
        ),
    });

    try {
      schema.validateSync(request.body, {
        abortEarly: false,
        strict: true,
      });
    } catch (err) {
      return response.status(400).json({ error: err.errors });
    }

    const { products } = request.body;

    const amount = calculateOrderAmount(products);

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: "brl",
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return response.status(200).json({
        clientSecret: paymentIntent.client_secret,
        dpmCheckerLink: `https://dashboard.stripe.com/settings/payment_methods/review?transaction_id=${paymentIntent.id}`,
      });
    } catch (err) {
      console.error("ERRO STRIPE:", err);

      return response.status(500).json({
        error: err.message,
      });
    }
  }
}

export default new CreateCheckoutSessionController();
