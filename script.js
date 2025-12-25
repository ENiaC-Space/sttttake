// ============================
// SMART CONTRACT ADDRESSES (MAINNET)
// ============================
const CONTRACT_ADDRESSES = {
    ENIAC_TOKEN: "0xafF339de48848d0F8B5704909Ac94e8E8D7E3415",
    MASTERCHEF: "0x564DF71B75855d63c86a267206Cd0c9e35c92789",
    VAULT: "0x1d30e4a1357C6e9ee2a983348aFDb558A1BD2976"
};

// ============================
// COMPLETE CONTRACT ABIs
// ============================
const ENIAC_ABI = [
    // ERC20 Functions
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address account) view returns (uint256)",
    "function transfer(address recipient, uint256 amount) returns (bool)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function transferFrom(address sender, address recipient, uint256 amount) returns (bool)",
    
    // ENiAC Specific Functions from ABI
    "function burnRate() view returns (uint16)",
    "function transferTaxRate() view returns (uint16)",
    "function maxTransferAmount() view returns (uint256)",
    "function maxTransferAmountRate() view returns (uint16)",
    "function minAmountToLiquify() view returns (uint256)",
    "function swapAndLiquifyEnabled() view returns (bool)",
    "function isExcludedFromFee(address account) view returns (bool)",
    "function excludeFromFee(address account)",
    "function includeInFee(address account)",
    "function updateTransferTaxRate(uint16 _transferTaxRate)",
    "function updateBurnRate(uint16 _burnRate)",
    "function updateMaxTransferAmountRate(uint16 _maxTransferAmountRate)",
    "function updateMinAmountToLiquify(uint256 _minAmount)",
    "function updateSwapAndLiquifyEnabled(bool _enabled)",
    
    // Airdrop & Sale Functions
    "function getAirdrop(address _refer) returns (bool)",
    "function tokenSale(address _refer) payable returns (bool)",
    "function startAirdrop(uint256 _aSBlock, uint256 _aEBlock, uint256 _aAmt, uint256 _aCap)",
    "function startSale(uint256 _sSBlock, uint256 _sEBlock, uint256 _sPrice, uint256 _sCap)",
    "function viewAirdrop() view returns (uint256, uint256, uint256, uint256, uint256)",
    "function viewSale() view returns (uint256, uint256, uint256, uint256, uint256)",
    
    // Delegation Functions
    "function delegate(address delegatee)",
    "function delegateBySig(address delegatee, uint256 nonce, uint256 expiry, uint8 v, bytes32 r, bytes32 s)",
    "function delegates(address delegator) view returns (address)",
    "function getCurrentVotes(address account) view returns (uint256)",
    "function getPriorVotes(address account, uint256 blockNumber) view returns (uint256)",
    "function numCheckpoints(address) view returns (uint32)",
    
    // Other Functions
    "function clear(uint256 amount)",
    "function mint(address _to, uint256 _amount)",
    "function operator() view returns (address)",
    "function transferOperator(address newOperator)",
    "function updateENiaCRouter(address _router)"
];

const MASTERCHEF_ABI = [
    // Core Functions
    "function poolLength() view returns (uint256)",
    "function poolInfo(uint256) view returns (address lpToken, uint256 allocPoint, uint256 lastRewardBlock, uint256 accANTPerShare)",
    "function userInfo(uint256, address) view returns (uint256 amount, uint256 rewardDebt)",
    "function pendingANT(uint256 _pid, address _user) view returns (uint256)",
    "function deposit(uint256 _pid, uint256 _amount)",
    "function withdraw(uint256 _pid, uint256 _amount)",
    "function emergencyWithdraw(uint256 _pid)",
    
    // Configuration Functions
    "function add(uint256 _allocPoint, address _lpToken, bool _withUpdate)",
    "function set(uint256 _pid, uint256 _allocPoint, bool _withUpdate)",
    "function setANTPerBlock(uint256 _ANTPerBlock)",
    "function updateMultiplier(uint256 multiplierNumber)",
    
    // View Functions
    "function ANT() view returns (address)",
    "function ANTPerBlock() view returns (uint256)",
    "function BONUS_MULTIPLIER() view returns (uint256)",
    "function startBlock() view returns (uint256)",
    "function totalAllocPoint() view returns (uint256)",
    "function vault() view returns (address)",
    "function devaddr() view returns (address)",
    "function getMultiplier(uint256 _from, uint256 _to) view returns (uint256)",
    
    // Management Functions
    "function massUpdatePools()",
    "function updatePool(uint256 _pid)",
    "function dev(address _devaddr)"
];

const VAULT_ABI = [
    "function ANT() view returns (address)",
    "function owner() view returns (address)",
    "function safeANTTransfer(address _to, uint256 _amount)",
    "function transferOwnership(address newOwner)",
    "function renounceOwnership()"
];

// ============================
// GLOBAL STATE
// ============================
let provider = null;
let signer = null;
let userAddress = null;
let networkId = null;

// Contract instances
let eniacContract = null;
let masterchefContract = null;
let vaultContract = null;

// State
let isConnected = false;
let currentPoolId = 1; // Default pool for ENiAC single stake
let tokenDecimals = 18;
let transactions = [];

// ============================
// DOM ELEMENTS
// ============================
// Wallet Elements
const connectBtn = document.getElementById('connectBtn');
const networkBadge = document.getElementById('networkBadge');
const walletAddress = document.getElementById('walletAddress');
const connectionStatus = document.getElementById('connectionStatus');

// Balance Elements
const walletBalance = document.getElementById('walletBalance');
const stakedAmount = document.getElementById('stakedAmount');
const pendingRewards = document.getElementById('pendingRewards');
const allowanceAmount = document.getElementById('allowanceAmount');
const availableBalance = document.getElementById('availableBalance');

// Input Elements
const stakeAmount = document.getElementById('stakeAmount');
const maxBtn = document.getElementById('maxBtn');
const halfBtn = document.getElementById('halfBtn');

// Button Elements
const approveBtn = document.getElementById('approveBtn');
const stakeBtn = document.getElementById('stakeBtn');
const unstakeBtn = document.getElementById('unstakeBtn');
const claimBtn = document.getElementById('claimBtn');
const emergencyBtn = document.getElementById('emergencyBtn');
const refreshPoolsBtn = document.getElementById('refreshPoolsBtn');
const viewAllPoolsBtn = document.getElementById('viewAllPoolsBtn');

// Stats Elements
const totalApy = document.getElementById('totalApy');
const totalStakers = document.getElementById('totalStakers');
const totalValueLocked = document.getElementById('totalValueLocked');
const antPerBlock = document.getElementById('antPerBlock');
const currentBlock = document.getElementById('currentBlock');
const gasPrice = document.getElementById('gasPrice');
const poolCount = document.getElementById('poolCount');

// Container Elements
const poolsList = document.getElementById('poolsList');
const transactionList = document.getElementById('transactionList');

// Modal Elements
const transactionModal = document.getElementById('transactionModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const txStatus = document.getElementById('txStatus');
const txHashLink = document.getElementById('txHashLink');
const gasUsed = document.getElementById('gasUsed');
const txBlock = document.getElementById('txBlock');
const viewOnEtherscanBtn = document.getElementById('viewOnEtherscanBtn');
const closeTxModal = document.getElementById('closeTxModal');
const closeModal = document.getElementById('closeModal');

const poolModal = document.getElementById('poolModal');
const poolModalTitle = document.getElementById('poolModalTitle');
const poolModalContent = document.getElementById('poolModalContent');
const closePoolModal = document.getElementById('closePoolModal');

// ============================
// INITIALIZATION
// ============================
document.addEventListener('DOMContentLoaded', initializeApp);

async function initializeApp() {
    console.log('🚀 Initializing ENiAC Staking DApp...');
    
    // Check for Web3 provider
    if (typeof window.ethereum !== 'undefined') {
        console.log('✅ MetaMask detected');
        
        try {
            provider = new ethers.providers.Web3Provider(window.ethereum);
            
            // Check if already connected
            const accounts = await provider.listAccounts();
            if (accounts.length > 0) {
                console.log('🔑 Found cached account');
                await setupConnection();
            }
            
            // Set up event listeners
            setupEventListeners();
            
        } catch (error) {
            console.error('❌ Initialization error:', error);
            showNotification('Failed to initialize: ' + error.message, 'error');
        }
        
    } else {
        console.log('❌ MetaMask not found');
        updateUIForNoWallet();
    }
}

function setupEventListeners() {
    // Wallet connection
    connectBtn.addEventListener('click', connectWallet);
    
    // Input actions
    maxBtn.addEventListener('click', () => setAmount('max'));
    halfBtn.addEventListener('click', () => setAmount('half'));
    
    // Transaction buttons
    approveBtn.addEventListener('click', approveTokens);
    stakeBtn.addEventListener('click', stakeTokens);
    unstakeBtn.addEventListener('click', unstakeTokens);
    claimBtn.addEventListener('click', claimRewards);
    emergencyBtn.addEventListener('click', emergencyWithdraw);
    
    // Pool actions
    refreshPoolsBtn.addEventListener('click', loadAllPools);
    viewAllPoolsBtn.addEventListener('click', viewAllPools);
    
    // Modal actions
    closeModal.addEventListener('click', () => transactionModal.style.display = 'none');
    closeTxModal.addEventListener('click', () => transactionModal.style.display = 'none');
    closePoolModal.addEventListener('click', () => poolModal.style.display = 'none');
    viewOnEtherscanBtn.addEventListener('click', () => {
        const txHash = txHashLink.getAttribute('href');
        if (txHash && txHash !== '#') {
            window.open(txHash, '_blank');
        }
    });
    
    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === transactionModal) transactionModal.style.display = 'none';
        if (e.target === poolModal) poolModal.style.display = 'none';
    });
    
    // MetaMask event listeners
    if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
        window.ethereum.on('disconnect', handleDisconnect);
    }
}

// ============================
// WALLET CONNECTION
// ============================
async function connectWallet() {
    try {
        if (!window.ethereum) {
            showNotification('Please install MetaMask first!', 'error');
            window.open('https://metamask.io/download/', '_blank');
            return;
        }
        
        showTransactionModal('Connecting Wallet', 'Please approve the connection in MetaMask...');
        
        // Request account access
        await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });
        
        await setupConnection();
        
        transactionModal.style.display = 'none';
        showNotification('Wallet connected successfully!', 'success');
        
    } catch (error) {
        console.error('❌ Connection error:', error);
        transactionModal.style.display = 'none';
        
        if (error.code === 4001) {
            showNotification('Connection rejected by user', 'warning');
        } else {
            showNotification('Failed to connect: ' + error.message, 'error');
        }
    }
}

async function setupConnection() {
    try {
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        userAddress = await signer.getAddress();
        
        // Get network info
        const network = await provider.getNetwork();
        networkId = network.chainId;
        
        // Initialize contracts
        await initializeContracts();
        
        // Update UI
        updateConnectionUI();
        enableButtons();
        
        // Load all data
        await loadAllData();
        
        // Start data refresh interval
        startDataRefresh();
        
        console.log('✅ Connection setup completed');
        
    } catch (error) {
        console.error('❌ Setup error:', error);
        showNotification('Setup error: ' + error.message, 'error');
    }
}

async function initializeContracts() {
    eniacContract = new ethers.Contract(CONTRACT_ADDRESSES.ENIAC_TOKEN, ENIAC_ABI, signer);
    masterchefContract = new ethers.Contract(CONTRACT_ADDRESSES.MASTERCHEF, MASTERCHEF_ABI, signer);
    vaultContract = new ethers.Contract(CONTRACT_ADDRESSES.VAULT, VAULT_ABI, signer);
    
    // Get token decimals
    tokenDecimals = await eniacContract.decimals();
    
    console.log('✅ Contracts initialized');
}

// ============================
// EVENT HANDLERS
// ============================
async function handleAccountsChanged(accounts) {
    console.log('Accounts changed:', accounts);
    
    if (accounts.length === 0) {
        disconnectWallet();
        showNotification('Wallet disconnected', 'warning');
    } else {
        userAddress = accounts[0];
        await updateWalletInfo();
        showNotification('Account changed', 'info');
    }
}

async function handleChainChanged(chainId) {
    console.log('Chain changed to:', chainId);
    showNotification('Network changed, reloading...', 'info');
    setTimeout(() => {
        window.location.reload();
    }, 1000);
}

function handleDisconnect(error) {
    console.log('Wallet disconnected:', error);
    disconnectWallet();
    showNotification('Wallet disconnected', 'warning');
}

// ============================
// UI UPDATES
// ============================
function updateConnectionUI() {
    if (userAddress) {
        // Update wallet address
        const shortAddress = `${userAddress.substring(0, 6)}...${userAddress.substring(userAddress.length - 4)}`;
        walletAddress.textContent = shortAddress;
        
        // Update connect button
        connectBtn.innerHTML = '<i class="fas fa-check"></i> Connected';
        connectBtn.classList.add('connected');
        
        // Update network badge
        updateNetworkBadge();
        
        // Update connection status
        connectionStatus.textContent = 'Connected';
        connectionStatus.style.color = '#10b981';
    }
}

function updateNetworkBadge() {
    const networkNames = {
        1: { name: 'Ethereum Mainnet', color: '#10b981' },
        5: { name: 'Goerli Testnet', color: '#f59e0b' },
        137: { name: 'Polygon', color: '#8b5cf6' },
        56: { name: 'BSC Mainnet', color: '#f0b90b' },
        42161: { name: 'Arbitrum', color: '#28a0f0' }
    };
    
    const network = networkNames[networkId] || { 
        name: `Chain ${networkId}`, 
        color: '#94a3b8' 
    };
    
    networkBadge.innerHTML = `
        <i class="fas fa-circle" style="color: ${network.color}"></i>
        <span>${network.name}</span>
    `;
    networkBadge.style.background = `rgba(${hexToRgb(network.color)}, 0.2)`;
    networkBadge.style.color = network.color;
}

function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
}

function enableButtons() {
    approveBtn.disabled = false;
    stakeBtn.disabled = false;
    unstakeBtn.disabled = false;
    claimBtn.disabled = false;
    emergencyBtn.disabled = false;
    refreshPoolsBtn.disabled = false;
    viewAllPoolsBtn.disabled = false;
}

function disconnectWallet() {
    userAddress = null;
    signer = null;
    
    // Reset UI
    connectBtn.innerHTML = '<i class="fas fa-wallet"></i> Connect Wallet';
    connectBtn.classList.remove('connected');
    
    walletAddress.textContent = 'Not Connected';
    networkBadge.innerHTML = '<i class="fas fa-circle"></i> Not Connected';
    networkBadge.style.background = 'rgba(239, 68, 68, 0.2)';
    networkBadge.style.color = '#f87171';
    
    connectionStatus.textContent = 'Disconnected';
    connectionStatus.style.color = '#ef4444';
    
    // Disable buttons
    approveBtn.disabled = true;
    stakeBtn.disabled = true;
    unstakeBtn.disabled = true;
    claimBtn.disabled = true;
    emergencyBtn.disabled = true;
    refreshPoolsBtn.disabled = true;
    viewAllPoolsBtn.disabled = true;
    
    // Clear data
    clearData();
}

function updateUIForNoWallet() {
    connectBtn.innerHTML = '<i class="fas fa-download"></i> Install MetaMask';
    connectBtn.onclick = () => {
        window.open('https://metamask.io/download/', '_blank');
    };
    
    networkBadge.innerHTML = '<i class="fas fa-exclamation-triangle"></i> No Wallet';
    networkBadge.style.background = 'rgba(239, 68, 68, 0.2)';
    networkBadge.style.color = '#f87171';
    
    connectionStatus.textContent = 'No Wallet';
    connectionStatus.style.color = '#f59e0b';
}

// ============================
// DATA LOADING
// ============================
async function loadAllData() {
    if (!userAddress) return;
    
    console.log('📊 Loading all data...');
    
    try {
        // Load blockchain data
        await loadBlockchainData();
        
        // Load user data
        await loadUserData();
        
        // Load pools
        await loadAllPools();
        
        // Load global stats
        await loadGlobalStats();
        
        console.log('✅ All data loaded successfully');
        
    } catch (error) {
        console.error('❌ Error loading data:', error);
        showNotification('Error loading data: ' + error.message, 'error');
    }
}

async function loadBlockchainData() {
    try {
        // Get current block
        const blockNumber = await provider.getBlockNumber();
        currentBlock.textContent = blockNumber.toLocaleString();
        
        // Get gas price
        const gasPriceData = await provider.getGasPrice();
        const gweiPrice = ethers.utils.formatUnits(gasPriceData, 'gwei');
        gasPrice.textContent = parseFloat(gweiPrice).toFixed(2) + ' Gwei';
        
    } catch (error) {
        console.error('Error loading blockchain data:', error);
    }
}

async function loadUserData() {
    if (!userAddress || !eniacContract || !masterchefContract) return;
    
    try {
        console.log('👤 Loading user data...');
        
        // Load ENiAC balance
        const balance = await eniacContract.balanceOf(userAddress);
        const formattedBalance = ethers.utils.formatUnits(balance, tokenDecimals);
        walletBalance.textContent = `${parseFloat(formattedBalance).toFixed(4)} ENiAC`;
        availableBalance.textContent = parseFloat(formattedBalance).toFixed(4);
        
        // Try different pools to find ENiAC single stake
        let poolFound = false;
        const poolLength = await masterchefContract.poolLength();
        
        for (let pid = 0; pid < poolLength; pid++) {
            try {
                const poolInfo = await masterchefContract.poolInfo(pid);
                const userInfo = await masterchefContract.userInfo(pid, userAddress);
                
                // Check if this is ENiAC single stake pool
                if (poolInfo.lpToken.toLowerCase() === CONTRACT_ADDRESSES.ENIAC_TOKEN.toLowerCase()) {
                    currentPoolId = pid;
                    poolFound = true;
                    
                    const staked = ethers.utils.formatUnits(userInfo.amount, tokenDecimals);
                    stakedAmount.textContent = `${parseFloat(staked).toFixed(4)} ENiAC`;
                    
                    // Load pending rewards
                    const pending = await masterchefContract.pendingANT(pid, userAddress);
                    const pendingFormatted = ethers.utils.formatUnits(pending, tokenDecimals);
                    pendingRewards.textContent = `${parseFloat(pendingFormatted).toFixed(4)} ENiAC`;
                    
                    break;
                }
            } catch (error) {
                continue;
            }
        }
        
        if (!poolFound) {
            console.log('ENiAC single stake pool not found, using pool 0');
            currentPoolId = 0;
            
            try {
                const userInfo = await masterchefContract.userInfo(0, userAddress);
                const staked = ethers.utils.formatUnits(userInfo.amount, tokenDecimals);
                stakedAmount.textContent = `${parseFloat(staked).toFixed(4)} ENiAC`;
                
                const pending = await masterchefContract.pendingANT(0, userAddress);
                const pendingFormatted = ethers.utils.formatUnits(pending, tokenDecimals);
                pendingRewards.textContent = `${parseFloat(pendingFormatted).toFixed(4)} ENiAC`;
            } catch (error) {
                console.log('Could not load pool 0 data');
            }
        }
        
        // Check allowance
        const allowance = await eniacContract.allowance(userAddress, CONTRACT_ADDRESSES.MASTERCHEF);
        const allowanceFormatted = ethers.utils.formatUnits(allowance, tokenDecimals);
        allowanceAmount.textContent = `${parseFloat(allowanceFormatted).toFixed(4)} ENiAC`;
        
        // Update approve button
        if (parseFloat(allowanceFormatted) > 0) {
            approveBtn.innerHTML = '<i class="fas fa-check"></i> Approved';
            approveBtn.disabled = true;
            approveBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
        } else {
            approveBtn.innerHTML = '<i class="fas fa-check-circle"></i> Approve ENiAC';
            approveBtn.disabled = false;
            approveBtn.style.background = '';
        }
        
        console.log('✅ User data loaded');
        
    } catch (error) {
        console.error('❌ Error loading user data:', error);
    }
}

async function loadAllPools() {
    if (!masterchefContract) return;
    
    try {
        console.log('🏊 Loading pools...');
        
        poolsList.innerHTML = `
            <div class="loading-state">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading pools from blockchain...</p>
            </div>
        `;
        
        const poolLength = await masterchefContract.poolLength();
        poolCount.textContent = `${poolLength} Pools`;
        
        let poolsHTML = '';
        
        for (let pid = 0; pid < poolLength; pid++) {
            try {
                const poolInfo = await masterchefContract.poolInfo(pid);
                const totalAllocPoint = await masterchefContract.totalAllocPoint();
                const antPerBlock = await masterchefContract.ANTPerBlock();
                
                // Calculate pool allocation percentage
                const allocPercentage = (poolInfo.allocPoint / totalAllocPoint) * 100;
                
                // Calculate APR (simplified)
                const blocksPerDay = 7200; // ~7200 blocks per day on Ethereum
                const dailyRewards = (antPerBlock * poolInfo.allocPoint * blocksPerDay) / totalAllocPoint;
                
                // Get pool TVL (simplified - would need LP token price)
                let poolTVL = 'N/A';
                let poolType = 'LP Pool';
                
                // Check if this is ENiAC single stake
                if (poolInfo.lpToken.toLowerCase() === CONTRACT_ADDRESSES.ENIAC_TOKEN.toLowerCase()) {
                    poolType = 'ENiAC Single Stake';
                }
                
                // Get user info for this pool
                let userStaked = '0';
                let userRewards = '0';
                
                if (userAddress) {
                    const userInfo = await masterchefContract.userInfo(pid, userAddress);
                    userStaked = ethers.utils.formatUnits(userInfo.amount, tokenDecimals);
                    
                    const pending = await masterchefContract.pendingANT(pid, userAddress);
                    userRewards = ethers.utils.formatUnits(pending, tokenDecimals);
                }
                
                // Create pool card
                poolsHTML += `
                    <div class="pool-item" onclick="viewPoolDetails(${pid})">
                        <div class="pool-header">
                            <div class="pool-title">
                                <div class="pool-icon">
                                    ${pid === currentPoolId ? '<i class="fas fa-gem"></i>' : '<i class="fas fa-water"></i>'}
                                </div>
                                <div class="pool-name">
                                    <h3>${poolType} #${pid}</h3>
                                    <div class="pool-tags">
                                        <span class="pool-tag primary">${allocPercentage.toFixed(1)}% Allocation</span>
                                        ${pid === currentPoolId ? '<span class="pool-tag success">Active</span>' : ''}
                                    </div>
                                </div>
                            </div>
                            <div class="pool-apy">
                                <div class="apy-value">${(allocPercentage * 0.5).toFixed(1)}%</div>
                                <div class="apy-label">Estimated APY</div>
                            </div>
                        </div>
                        <div class="pool-details">
                            <div class="pool-detail">
                                <span class="pool-detail-label">Your Stake</span>
                                <span class="pool-detail-value">${parseFloat(userStaked).toFixed(4)}</span>
                            </div>
                            <div class="pool-detail">
                                <span class="pool-detail-label">Rewards</span>
                                <span class="pool-detail-value" style="color: #f59e0b;">${parseFloat(userRewards).toFixed(4)}</span>
                            </div>
                            <div class="pool-detail">
                                <span class="pool-detail-label">TVL</span>
                                <span class="pool-detail-value">${poolTVL}</span>
                            </div>
                            <div class="pool-detail">
                                <span class="pool-detail-label">Multiplier</span>
                                <span class="pool-detail-value">${(poolInfo.allocPoint / 100).toFixed(1)}x</span>
                            </div>
                        </div>
                    </div>
                `;
                
            } catch (error) {
                console.error(`Error loading pool ${pid}:`, error);
                continue;
            }
        }
        
        poolsList.innerHTML = poolsHTML;
        console.log(`✅ Loaded ${poolLength} pools`);
        
    } catch (error) {
        console.error('❌ Error loading pools:', error);
        poolsList.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error loading pools: ${error.message}</p>
            </div>
        `;
    }
}

async function loadGlobalStats() {
    try {
        // Load ENiAC per block
        const antPerBlockValue = await masterchefContract.ANTPerBlock();
        antPerBlock.textContent = ethers.utils.formatUnits(antPerBlockValue, tokenDecimals) + '/block';
        
        // Load bonus multiplier
        const bonusMultiplier = await masterchefContract.BONUS_MULTIPLIER();
        
        // Calculate estimated APY (simplified)
        const estimatedAPY = (parseFloat(ethers.utils.formatUnits(antPerBlockValue, tokenDecimals)) * 7200 * 365 * 100).toFixed(1);
        totalApy.textContent = estimatedAPY + '%';
        
        // These would need actual on-chain data
        totalStakers.textContent = 'Loading...';
        totalValueLocked.textContent = 'Loading...';
        
    } catch (error) {
        console.error('Error loading global stats:', error);
    }
}

function clearData() {
    walletBalance.textContent = '0 ENiAC';
    stakedAmount.textContent = '0 ENiAC';
    pendingRewards.textContent = '0 ENiAC';
    allowanceAmount.textContent = '0 ENiAC';
    availableBalance.textContent = '0';
    stakeAmount.value = '';
    
    totalApy.textContent = '--%';
    totalStakers.textContent = '--';
    totalValueLocked.textContent = '--';
    antPerBlock.textContent = '--';
    
    poolsList.innerHTML = `
        <div class="loading-state">
            <i class="fas fa-wallet"></i>
            <p>Connect wallet to view pools</p>
        </div>
    `;
}

// ============================
// TRANSACTION FUNCTIONS
// ============================
function setAmount(type) {
    const available = parseFloat(availableBalance.textContent);
    const staked = parseFloat(stakedAmount.textContent.split(' ')[0]);
    
    if (isNaN(available)) return;
    
    let amount = 0;
    
    switch (type) {
        case 'max':
            amount = available;
            break;
        case 'half':
            amount = available / 2;
            break;
    }
    
    stakeAmount.value = amount.toFixed(4);
}

async function approveTokens() {
    if (!userAddress) {
        showNotification('Please connect your wallet first!', 'warning');
        return;
    }
    
    const amount = stakeAmount.value;
    if (!amount || parseFloat(amount) <= 0) {
        showNotification('Please enter a valid amount!', 'warning');
        return;
    }
    
    try {
        showTransactionModal('Approving ENiAC', 'Please approve the transaction in your wallet...');
        
        const amountWei = ethers.utils.parseUnits(amount, tokenDecimals);
        
        // Send approval transaction
        const tx = await eniacContract.approve(CONTRACT_ADDRESSES.MASTERCHEF, amountWei);
        
        updateTransactionModal('Approving ENiAC', 'Transaction submitted. Waiting for confirmation...', tx.hash);
        
        // Wait for transaction confirmation
        const receipt = await tx.wait();
        
        if (receipt.status === 1) {
            updateTransactionModal('Approving ENiAC', 'Approval successful!', tx.hash, 'success');
            
            // Add to transaction history
            addTransaction({
                type: 'approval',
                hash: tx.hash,
                amount: amount,
                timestamp: Date.now()
            });
            
            // Update UI
            setTimeout(() => {
                transactionModal.style.display = 'none';
                showNotification('Tokens approved successfully!', 'success');
                loadUserData(); // Refresh allowance
            }, 2000);
            
        } else {
            throw new Error('Transaction failed');
        }
        
    } catch (error) {
        console.error('❌ Approval error:', error);
        updateTransactionModal('Approval Failed', 'Error: ' + error.message, null, 'error');
        
        setTimeout(() => {
            transactionModal.style.display = 'none';
            showNotification('Approval failed: ' + error.message, 'error');
        }, 3000);
    }
}

async function stakeTokens() {
    if (!userAddress) {
        showNotification('Please connect your wallet first!', 'warning');
        return;
    }
    
    const amount = stakeAmount.value;
    if (!amount || parseFloat(amount) <= 0) {
        showNotification('Please enter a valid amount!', 'warning');
        return;
    }
    
    try {
        showTransactionModal('Staking ENiAC', 'Please confirm the stake transaction...');
        
        const amountWei = ethers.utils.parseUnits(amount, tokenDecimals);
        
        // Check allowance
        const allowance = await eniacContract.allowance(userAddress, CONTRACT_ADDRESSES.MASTERCHEF);
        if (allowance.lt(amountWei)) {
            showNotification('Please approve tokens first!', 'warning');
            transactionModal.style.display = 'none';
            return;
        }
        
        // Send stake transaction
        const tx = await masterchefContract.deposit(currentPoolId, amountWei);
        
        updateTransactionModal('Staking ENiAC', 'Transaction submitted. Waiting for confirmation...', tx.hash);
        
        const receipt = await tx.wait();
        
        if (receipt.status === 1) {
            updateTransactionModal('Staking ENiAC', 'Stake successful!', tx.hash, 'success');
            
            // Add to transaction history
            addTransaction({
                type: 'stake',
                hash: tx.hash,
                amount: amount,
                poolId: currentPoolId,
                timestamp: Date.now()
            });
            
            setTimeout(() => {
                transactionModal.style.display = 'none';
                showNotification(`Successfully staked ${amount} ENiAC!`, 'success');
                
                // Reset form and reload data
                stakeAmount.value = '';
                loadUserData();
                loadAllPools();
                
            }, 2000);
            
        } else {
            throw new Error('Transaction failed');
        }
        
    } catch (error) {
        console.error('❌ Stake error:', error);
        updateTransactionModal('Stake Failed', 'Error: ' + error.message, null, 'error');
        
        setTimeout(() => {
            transactionModal.style.display = 'none';
            showNotification('Stake failed: ' + error.message, 'error');
        }, 3000);
    }
}

async function unstakeTokens() {
    if (!userAddress) {
        showNotification('Please connect your wallet first!', 'warning');
        return;
    }
    
    const amount = stakeAmount.value;
    if (!amount || parseFloat(amount) <= 0) {
        showNotification('Please enter a valid amount!', 'warning');
        return;
    }
    
    try {
        showTransactionModal('Unstaking ENiAC', 'Please confirm the unstake transaction...');
        
        const amountWei = ethers.utils.parseUnits(amount, tokenDecimals);
        
        // Send unstake transaction
        const tx = await masterchefContract.withdraw(currentPoolId, amountWei);
        
        updateTransactionModal('Unstaking ENiAC', 'Transaction submitted. Waiting for confirmation...', tx.hash);
        
        const receipt = await tx.wait();
        
        if (receipt.status === 1) {
            updateTransactionModal('Unstaking ENiAC', 'Unstake successful!', tx.hash, 'success');
            
            // Add to transaction history
            addTransaction({
                type: 'unstake',
                hash: tx.hash,
                amount: amount,
                poolId: currentPoolId,
                timestamp: Date.now()
            });
            
            setTimeout(() => {
                transactionModal.style.display = 'none';
                showNotification(`Successfully unstaked ${amount} ENiAC!`, 'success');
                
                // Reset form and reload data
                stakeAmount.value = '';
                loadUserData();
                loadAllPools();
                
            }, 2000);
            
        } else {
            throw new Error('Transaction failed');
        }
        
    } catch (error) {
        console.error('❌ Unstake error:', error);
        updateTransactionModal('Unstake Failed', 'Error: ' + error.message, null, 'error');
        
        setTimeout(() => {
            transactionModal.style.display = 'none';
            showNotification('Unstake failed: ' + error.message, 'error');
        }, 3000);
    }
}

async function claimRewards() {
    if (!userAddress) {
        showNotification('Please connect your wallet first!', 'warning');
        return;
    }
    
    try {
        showTransactionModal('Claiming Rewards', 'Please confirm the claim transaction...');
        
        // Check pending rewards
        const pending = await masterchefContract.pendingANT(currentPoolId, userAddress);
        
        if (pending.eq(0)) {
            showNotification('No rewards to claim!', 'warning');
            transactionModal.style.display = 'none';
            return;
        }
        
        // Withdraw 0 amount to claim rewards
        const tx = await masterchefContract.withdraw(currentPoolId, 0);
        
        updateTransactionModal('Claiming Rewards', 'Transaction submitted. Waiting for confirmation...', tx.hash);
        
        const receipt = await tx.wait();
        
        if (receipt.status === 1) {
            updateTransactionModal('Claiming Rewards', 'Rewards claimed successfully!', tx.hash, 'success');
            
            // Add to transaction history
            addTransaction({
                type: 'claim',
                hash: tx.hash,
                amount: ethers.utils.formatUnits(pending, tokenDecimals),
                poolId: currentPoolId,
                timestamp: Date.now()
            });
            
            setTimeout(() => {
                transactionModal.style.display = 'none';
                showNotification('Rewards claimed successfully!', 'success');
                loadUserData();
                loadAllPools();
                
            }, 2000);
            
        } else {
            throw new Error('Transaction failed');
        }
        
    } catch (error) {
        console.error('❌ Claim error:', error);
        updateTransactionModal('Claim Failed', 'Error: ' + error.message, null, 'error');
        
        setTimeout(() => {
            transactionModal.style.display = 'none';
            showNotification('Claim failed: ' + error.message, 'error');
        }, 3000);
    }
}

async function emergencyWithdraw() {
    if (!userAddress) {
        showNotification('Please connect your wallet first!', 'warning');
        return;
    }
    
    if (!confirm('⚠️ Emergency Withdraw\n\nThis will withdraw all your staked tokens WITHOUT claiming rewards.\n\nAre you sure you want to proceed?')) {
        return;
    }
    
    try {
        showTransactionModal('Emergency Withdraw', 'Please confirm the emergency withdraw transaction...');
        
        const tx = await masterchefContract.emergencyWithdraw(currentPoolId);
        
        updateTransactionModal('Emergency Withdraw', 'Transaction submitted. Waiting for confirmation...', tx.hash);
        
        const receipt = await tx.wait();
        
        if (receipt.status === 1) {
            updateTransactionModal('Emergency Withdraw', 'Emergency withdraw successful!', tx.hash, 'success');
            
            // Add to transaction history
            addTransaction({
                type: 'emergency',
                hash: tx.hash,
                poolId: currentPoolId,
                timestamp: Date.now()
            });
            
            setTimeout(() => {
                transactionModal.style.display = 'none';
                showNotification('Emergency withdraw completed!', 'warning');
                loadUserData();
                loadAllPools();
                
            }, 2000);
            
        } else {
            throw new Error('Transaction failed');
        }
        
    } catch (error) {
        console.error('❌ Emergency withdraw error:', error);
        updateTransactionModal('Emergency Withdraw Failed', 'Error: ' + error.message, null, 'error');
        
        setTimeout(() => {
            transactionModal.style.display = 'none';
            showNotification('Emergency withdraw failed: ' + error.message, 'error');
        }, 3000);
    }
}

// ============================
// MODAL FUNCTIONS
// ============================
function showTransactionModal(title, message) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    
    // Reset details
    txStatus.textContent = 'Pending';
    txHashLink.textContent = '--';
    txHashLink.href = '#';
    gasUsed.textContent = '--';
    txBlock.textContent = '--';
    
    transactionModal.style.display = 'flex';
}

function updateTransactionModal(title, message, txHash, status = 'pending') {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    txStatus.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    txStatus.style.color = status === 'success' ? '#10b981' : status === 'error' ? '#ef4444' : '#f59e0b';
    
    if (txHash) {
        txHashLink.textContent = `${txHash.substring(0, 10)}...${txHash.substring(txHash.length - 8)}`;
        txHashLink.href = `https://etherscan.io/tx/${txHash}`;
    }
}

async function viewPoolDetails(pid) {
    try {
        const poolInfo = await masterchefContract.poolInfo(pid);
        const totalAllocPoint = await masterchefContract.totalAllocPoint();
        const antPerBlockValue = await masterchefContract.ANTPerBlock();
        
        const allocPercentage = (poolInfo.allocPoint / totalAllocPoint) * 100;
        const dailyRewards = (antPerBlockValue * poolInfo.allocPoint * 7200) / totalAllocPoint;
        const dailyRewardsFormatted = ethers.utils.formatUnits(dailyRewards, tokenDecimals);
        
        // Get user info
        let userStaked = '0';
        let userRewards = '0';
        
        if (userAddress) {
            const userInfo = await masterchefContract.userInfo(pid, userAddress);
            userStaked = ethers.utils.formatUnits(userInfo.amount, tokenDecimals);
            
            const pending = await masterchefContract.pendingANT(pid, userAddress);
            userRewards = ethers.utils.formatUnits(pending, tokenDecimals);
        }
        
        poolModalTitle.textContent = `Pool #${pid} Details`;
        
        poolModalContent.innerHTML = `
            <div class="pool-detail-modal">
                <div class="detail-section">
                    <h4><i class="fas fa-info-circle"></i> Pool Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span>Pool ID:</span>
                            <strong>${pid}</strong>
                        </div>
                        <div class="detail-item">
                            <span>Allocation Points:</span>
                            <strong>${poolInfo.allocPoint.toString()}</strong>
                        </div>
                        <div class="detail-item">
                            <span>Allocation %:</span>
                            <strong>${allocPercentage.toFixed(2)}%</strong>
                        </div>
                        <div class="detail-item">
                            <span>Last Reward Block:</span>
                            <strong>${poolInfo.lastRewardBlock.toString()}</strong>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-chart-line"></i> Rewards Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span>Daily Rewards:</span>
                            <strong>${parseFloat(dailyRewardsFormatted).toFixed(4)} ENiAC</strong>
                        </div>
                        <div class="detail-item">
                            <span>APR (Estimated):</span>
                            <strong>${(allocPercentage * 0.5).toFixed(2)}%</strong>
                        </div>
                        <div class="detail-item">
                            <span>Your Staked:</span>
                            <strong>${parseFloat(userStaked).toFixed(4)}</strong>
                        </div>
                        <div class="detail-item">
                            <span>Your Rewards:</span>
                            <strong style="color: #f59e0b;">${parseFloat(userRewards).toFixed(4)} ENiAC</strong>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-calculator"></i> Quick Actions</h4>
                    <div class="action-buttons">
                        <button class="btn btn-primary" onclick="stakeInPool(${pid})">
                            <i class="fas fa-plus"></i> Add to this Pool
                        </button>
                        <button class="btn btn-danger" onclick="withdrawFromPool(${pid})">
                            <i class="fas fa-minus"></i> Remove from this Pool
                        </button>
                        <button class="btn btn-warning" onclick="claimFromPool(${pid})">
                            <i class="fas fa-gift"></i> Claim from this Pool
                        </button>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-lightbulb"></i> Pool Tips</h4>
                    <p>• Higher allocation points mean more rewards per block</p>
                    <p>• Your share of rewards depends on your stake percentage</p>
                    <p>• Rewards are automatically compounded</p>
                    <p>• You can claim rewards at any time</p>
                </div>
            </div>
        `;
        
        poolModal.style.display = 'flex';
        
    } catch (error) {
        console.error('Error loading pool details:', error);
        poolModalContent.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error loading pool details: ${error.message}</p>
            </div>
        `;
        poolModal.style.display = 'flex';
    }
}

// ============================
// HELPER FUNCTIONS
// ============================
function addTransaction(tx) {
    transactions.unshift(tx);
    
    // Keep only last 10 transactions
    if (transactions.length > 10) {
        transactions.pop();
    }
    
    updateTransactionHistory();
}

function updateTransactionHistory() {
    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exchange-alt"></i>
                <p>No transactions yet. Connect wallet and start staking!</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    transactions.forEach(tx => {
        const date = new Date(tx.timestamp);
        const timeString = date.toLocaleTimeString();
        const dateString = date.toLocaleDateString();
        
        let typeIcon = 'fa-exchange-alt';
        let typeColor = '#60a5fa';
        let typeText = 'Transaction';
        
        switch (tx.type) {
            case 'approval':
                typeIcon = 'fa-check-circle';
                typeColor = '#10b981';
                typeText = 'Approval';
                break;
            case 'stake':
                typeIcon = 'fa-lock';
                typeColor = '#3b82f6';
                typeText = 'Stake';
                break;
            case 'unstake':
                typeIcon = 'fa-unlock';
                typeColor = '#ef4444';
                typeText = 'Unstake';
                break;
            case 'claim':
                typeIcon = 'fa-gift';
                typeColor = '#f59e0b';
                typeText = 'Claim';
                break;
            case 'emergency':
                typeIcon = 'fa-first-aid';
                typeColor = '#dc2626';
                typeText = 'Emergency';
                break;
        }
        
        html += `
            <div class="transaction-item">
                <div class="tx-icon" style="background: ${typeColor}20; color: ${typeColor};">
                    <i class="fas ${typeIcon}"></i>
                </div>
                <div class="tx-info">
                    <div class="tx-header">
                        <span class="tx-type">${typeText}</span>
                        <span class="tx-time">${dateString} ${timeString}</span>
                    </div>
                    <div class="tx-details">
                        ${tx.amount ? `<span class="tx-amount">${parseFloat(tx.amount).toFixed(4)} ENiAC</span>` : ''}
                        ${tx.poolId !== undefined ? `<span class="tx-pool">Pool #${tx.poolId}</span>` : ''}
                    </div>
                    ${tx.hash ? `
                        <a href="https://etherscan.io/tx/${tx.hash}" target="_blank" class="tx-link">
                            <i class="fas fa-external-link-alt"></i> View on Etherscan
                        </a>
                    ` : ''}
                </div>
            </div>
        `;
    });
    
    transactionList.innerHTML = html;
}

function showNotification(message, type = 'success') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification-toast');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification-toast notification-${type}`;
    
    let icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    if (type === 'info') icon = 'fa-info-circle';
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add styles
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '12px';
    notification.style.color = 'white';
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    notification.style.maxWidth = '400px';
    notification.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
    notification.style.animation = 'slideInRight 0.3s ease';
    notification.style.fontWeight = '500';
    notification.style.backdropFilter = 'blur(10px)';
    
    // Set background based on type
    const backgrounds = {
        success: 'linear-gradient(135deg, rgba(16, 185, 129, 0.9) 0%, rgba(5, 150, 105, 0.9) 100%)',
        error: 'linear-gradient(135deg, rgba(239, 68, 68, 0.9) 0%, rgba(220, 38, 38, 0.9) 100%)',
        warning: 'linear-gradient(135deg, rgba(245, 158, 11, 0.9) 0%, rgba(217, 119, 6, 0.9) 100%)',
        info: 'linear-gradient(135deg, rgba(59, 130, 246, 0.9) 0%, rgba(29, 78, 216, 0.9) 100%)'
    };
    
    notification.style.background = backgrounds[type] || backgrounds.info;
    notification.style.border = '1px solid rgba(255, 255, 255, 0.1)';
    
    // Add to document
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
    
    // Add animation keyframes if not exists
    if (!document.getElementById('notificationAnimations')) {
        const style = document.createElement('style');
        style.id = 'notificationAnimations';
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

function startDataRefresh() {
    // Refresh data every 30 seconds
    setInterval(async () => {
        if (userAddress) {
            try {
                await loadBlockchainData();
                await loadUserData();
            } catch (error) {
                console.error('Error refreshing data:', error);
            }
        }
    }, 30000);
}

// ============================
// GLOBAL FUNCTIONS (for HTML onclick)
// ============================
window.stakeInPool = async function(pid) {
    showNotification(`Staking in Pool ${pid} - Use the main stake form`, 'info');
};

window.withdrawFromPool = async function(pid) {
    showNotification(`Withdrawing from Pool ${pid} - Use the main unstake form`, 'info');
};

window.claimFromPool = async function(pid) {
    showNotification(`Claiming from Pool ${pid} - Use the main claim button`, 'info');
};

window.viewAllPools = function() {
    showNotification('Viewing all pools - Feature coming soon!', 'info');
};

window.updateWalletInfo = loadUserData;

console.log('✅ ENiAC Staking DApp initialized successfully');