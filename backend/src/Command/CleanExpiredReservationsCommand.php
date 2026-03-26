<?php

namespace App\Command;

use App\Repository\StockReservationRepository;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:clean-expired-reservations',
    description: 'Clean expired stock reservations (older than 15 minutes)',
)]
class CleanExpiredReservationsCommand extends Command
{
    public function __construct(
        private StockReservationRepository $reservationRepository
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $deletedCount = $this->reservationRepository->deleteExpired();

        if ($deletedCount > 0) {
            $io->success("Deleted {$deletedCount} expired reservation(s).");
        } else {
            $io->info('No expired reservations found.');
        }

        return Command::SUCCESS;
    }
}
