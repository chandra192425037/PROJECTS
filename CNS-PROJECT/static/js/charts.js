/**
 * Chart.js Visualization Helpers for Secure Online Voting System
 */

const ChartColors = {
    cyan: '#00f5d4',
    blue: '#3a86ff',
    purple: '#7209b7',
    coral: '#f72585',
    amber: '#fbbf24',
    emerald: '#10b981',
    slate: '#334155',
    gridLines: '#1e293b'
};

function renderResultsChart(canvasId, candidateNames, voteCounts) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const colorPalette = [
        ChartColors.cyan,
        ChartColors.blue,
        ChartColors.coral,
        ChartColors.amber,
        ChartColors.purple,
        ChartColors.emerald
    ];

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: candidateNames,
            datasets: [{
                label: 'Votes Cast',
                data: voteCounts,
                backgroundColor: colorPalette.slice(0, candidateNames.length),
                borderColor: '#1e293b',
                borderWidth: 1,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#0f172a',
                    titleColor: '#f8fafc',
                    bodyColor: '#38bdf8',
                    borderColor: '#334155',
                    borderWidth: 1,
                    padding: 10
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#94a3b8',
                        precision: 0
                    },
                    grid: {
                        color: ChartColors.gridLines
                    }
                },
                x: {
                    ticks: {
                        color: '#cbd5e1',
                        font: {
                            weight: '600'
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function renderTurnoutDoughnut(canvasId, votesCast, remainingVoters, turnoutPercentage) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Votes Cast', 'Non-Voting Registered'],
            datasets: [{
                data: [votesCast, Math.max(0, remainingVoters)],
                backgroundColor: [ChartColors.cyan, ChartColors.slate],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: '#0f172a',
                    titleColor: '#f8fafc',
                    bodyColor: '#38bdf8',
                    borderColor: '#334155',
                    borderWidth: 1
                }
            }
        }
    });
}
