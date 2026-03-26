<?php

namespace App\Service;

use App\Entity\Order;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Address;
use Twig\Environment;

final class EmailService
{
    public function __construct(
        private readonly MailerInterface $mailer,
        private readonly Environment $twig,
    ) {}

    public function sendOrderConfirmation(Order $order): void
    {
        $shippingAddress = json_decode($order->getShippingAddress(), true);
        $customerEmail = $shippingAddress['email'] ?? null;

        if (!$customerEmail) {
            throw new \RuntimeException('No customer email found in shipping address for order ' . $order->getOrderNumber());
        }

        // Build items array for the template
        $items = [];
        foreach ($order->getItems() as $item) {
            $items[] = [
                'name' => $item->getProductName(),
                'quantity' => $item->getQuantity(),
                'weight' => $item->getWeight(),
                'price' => $item->getPrice(),
                'subtotal' => $item->getSubtotal(),
            ];
        }

        $email = (new TemplatedEmail())
            ->from(new Address('commandes@labrulerie.fr', 'La Brulerie'))
            ->to($customerEmail)
            ->subject('Confirmation de commande ' . $order->getOrderNumber())
            ->htmlTemplate('emails/order_confirmation.html.twig')
            ->context([
                'orderNumber' => $order->getOrderNumber(),
                'items' => $items,
                'subtotal' => $order->getSubtotal(),
                'shippingCost' => $order->getShippingCost(),
                'totalAmount' => $order->getTotalAmount(),
                'shippingAddress' => $shippingAddress,
            ]);

        $this->mailer->send($email);
    }
}
