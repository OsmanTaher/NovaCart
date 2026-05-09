import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import connectDB from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';
import Notification from '@/models/Notification';
import { getAuthFromCookies } from '@/lib/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request) {
    try {
        const auth = await getAuthFromCookies();
        if (!auth) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

        const { productId, qty = 1 } = await request.json();
        await connectDB();

        const product = await Product.findById(productId);
        if (!product) return NextResponse.json({ message: 'Product not found' }, { status: 404 });
        if (product.stock < qty) return NextResponse.json({ message: 'Not enough stock' }, { status: 400 });

        const order = await Order.create({
            user: auth.userId,
            orderItems: [{ product: product._id, name: product.title, image: product.imageUrl, price: product.price, qty: Number(qty) }],
            totalPrice: product.price * Number(qty),
            status: 'pending',
        });

        // Notify Admins
        const admins = await User.find({ role: 'admin' });
        const currentUser = await User.findById(auth.userId);
        const userName = currentUser ? currentUser.name : 'A user'; // Fallback just in case

        const notifications = admins.map(admin => ({
            user: admin._id,
            message: `New Order from ${userName}: ${order._id} - $${order.totalPrice.toFixed(2)}`,
            type: 'order',
            isRead: false
        }));

        if (notifications.length > 0) {
            await Notification.insertMany(notifications);
        }

        const baseUrl = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000';
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: product.currency.toLowerCase(),
                    product_data: { name: product.title, images: [product.imageUrl] },
                    unit_amount: Math.round(product.price * 100),
                },
                quantity: Number(qty),
            }],
            mode: 'payment',
            success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${baseUrl}/cancel`,
            metadata: { orderId: order._id.toString() },
        });

        order.stripeSessionId = session.id;
        await order.save();

        return NextResponse.json({ url: session.url });
    } catch (error) {
        console.error('Checkout error:', error);
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}
