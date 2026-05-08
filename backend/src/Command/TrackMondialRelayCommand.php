<?php

namespace App\Command;

use App\Entity\Order;
use App\Service\MondialRelayService;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:track-mondial-relay',
    description: 'Track Mondial Relay shipments and update delivery status',
)]
class TrackMondialRelayCommand extends Command
{
    private const BATCH_SIZE = 50;

    public function __construct(
        private EntityManagerInterface $em,
        private MondialRelayService $mondialRelay,
        private LoggerInterface $logger,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $io->title('Suivi des expeditions Mondial Relay');

        $updated = 0;
        $skipped = 0;
        $page = 0;

        do {
            $orders = $this->em->getRepository(Order::class)->createQueryBuilder('o')
                ->where('o.deliveryType = :type')
                ->andWhere('o.deliveryStatus IN (:statuses)')
                ->andWhere('o.trackingNumber IS NOT NULL')
                ->setParameter('type', 'mondial_relay')
                ->setParameter('statuses', ['label_generated', 'shipped'])
                ->setMaxResults(self::BATCH_SIZE)
                ->setFirstResult($page * self::BATCH_SIZE)
                ->getQuery()
                ->getResult();

            foreach ($orders as $order) {
                try {
                    $status = $this->mondialRelay->trackShipment($order->getTrackingNumber());

                    $newStatus = match ($status) {
                        'picked_up' => 'delivered',
                        'returned' => 'returned',
                        default => null,
                    };

                    if ($newStatus && $newStatus !== $order->getDeliveryStatus()) {
                        $order->setDeliveryStatus($newStatus);

                        if ($newStatus === 'delivered') {
                            $order->setDeliveredAt(new \DateTimeImmutable());
                            $order->setStatus('delivered');
                        }

                        $this->em->flush();
                        $updated++;

                        $io->text("Commande {$order->getOrderNumber()}: {$newStatus}");
                    } else {
                        $skipped++;
                    }
                } catch (\Exception $e) {
                    $this->logger->warning('Tracking error for order ' . $order->getOrderNumber(), [
                        'error' => $e->getMessage(),
                    ]);
                    $skipped++;
                }
            }

            $this->em->clear();
            $page++;
        } while (count($orders) === self::BATCH_SIZE);

        $io->success("Suivi termine: {$updated} mis a jour, {$skipped} inchanges");

        return Command::SUCCESS;
    }
}
