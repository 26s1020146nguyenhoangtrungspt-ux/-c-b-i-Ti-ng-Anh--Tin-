import { StudioState } from '../types/studio';

export const SEED_TIMESTAMP = '2026-03-01T09:00:00.000Z';

export function createSeedState(): StudioState {
  return {
    version: 1,
    glossaryMode: true,
    activePassageId: 'p-bigo',
    filterScope: 'current',
    reviewMode: {
      hideQaAnswers: true,
      hideQuizAnswers: true,
    },
    passages: [
      {
        id: 'p-bigo',
        title: 'Time Complexity and Big-O Notation',
        category: 'Algorithms',
        difficulty: 'Cơ bản',
        readingMinutes: 3,
        learningGoalVi:
          'Hiểu cách đánh giá tốc độ tăng trưởng của thuật toán khi kích thước dữ liệu đầu vào tăng lên.',
        updatedAt: SEED_TIMESTAMP,
        content: `When engineers compare two algorithms that solve the same problem, measuring execution time in seconds is unreliable because hardware speeds and background workloads vary. Instead, computer science uses asymptotic analysis to describe how running time grows relative to the input size n.

Big-O notation expresses an upper bound on this growth rate while ignoring constant factors and lower-order terms. For example, an array lookup by index runs in constant time, written as O(1), because it takes the same number of operations regardless of array length. Searching through an unsorted list requires linear time, or O(n), since every element may need inspection in the worst case.

More efficient search algorithms, such as binary search on a sorted array, divide the search space in half at each step and achieve logarithmic time O(log n). Understanding these complexity classes helps developers avoid performance bottlenecks before code reaches production.`,
      },
      {
        id: 'p-tcp',
        title: 'How TCP Guarantees Reliable Delivery',
        category: 'Networking',
        difficulty: 'Cơ bản',
        readingMinutes: 3,
        learningGoalVi:
          'Nắm cơ chế bắt tay 3 bước, đánh số thứ tự gói tin và xác nhận ACK trong giao thức TCP/IP.',
        updatedAt: SEED_TIMESTAMP,
        content: `In the TCP/IP suite, the Internet Protocol (IP) delivers packets on a best-effort basis, meaning packets can arrive out of order, get duplicated, or vanish during network congestion. To build dependable applications like web browsers and email clients on top of IP, the Transmission Control Protocol (TCP) introduces strict reliability guarantees.

Before exchanging data, a client and server establish a connection through a three-way handshake using SYN and ACK flags. Each transmitted byte receives a sequence number so the receiver can reassemble segments in the exact order they were sent.

When segments arrive intact, the receiver sends back an acknowledgment. If the sender's retransmission timer expires without receiving confirmation, TCP assumes packet loss occurred and resends the missing segment while throttling its transmission rate to relieve congestion.`,
      },
      {
        id: 'p-vmem',
        title: 'Virtual Memory and Paging Basics',
        category: 'Operating Systems',
        difficulty: 'Trung bình',
        readingMinutes: 4,
        learningGoalVi:
          'Phân biệt bộ nhớ ảo và RAM vật lý, hiểu vai trò của Page Table và Page Fault.',
        updatedAt: SEED_TIMESTAMP,
        content: `Modern operating systems run dozens of processes concurrently without letting them overwrite each other's data. Virtual memory achieves this isolation by giving every process the illusion of a private, contiguous address space that can even exceed the capacity of physical RAM.

Under paging, the operating system divides virtual memory into fixed-size blocks called pages and maps them to physical memory frames. The Memory Management Unit (MMU) translates each virtual address into a physical address at runtime using a data structure known as the page table.

If a program accesses a page currently stored on secondary disk rather than in RAM, the hardware triggers a page fault. The operating system pauses the thread, loads the required page into an available frame, updates the page table, and seamlessly resumes execution.`,
      },
      {
        id: 'p-acid',
        title: 'Relational Databases and ACID Properties',
        category: 'Databases',
        difficulty: 'Cơ bản',
        readingMinutes: 3,
        learningGoalVi:
          'Hiểu 4 tính chất ACID đảm bảo giao dịch cơ sở dữ liệu an toàn ngay cả khi gặp sự cố.',
        updatedAt: SEED_TIMESTAMP,
        content: `A database transaction groups multiple read and write operations into a single logical unit of work, such as transferring funds between two bank accounts. If a power failure interrupts the process halfway, partial updates could leave financial records corrupted.

To prevent inconsistent states, relational databases enforce the ACID properties: Atomicity, Consistency, Isolation, and Durability. Atomicity guarantees an all-or-nothing outcome—either every operation succeeds, or the system executes a rollback to undo partial changes.

Consistency ensures each transaction moves the database from one valid state to another while respecting schema constraints. Isolation prevents concurrent transactions from interfering with each other, and Durability promises that once a transaction commits, its effects survive crashes through write-ahead logging.`,
      },
      {
        id: 'p-cache',
        title: 'CPU Cache Hierarchy and Locality',
        category: 'Architecture',
        difficulty: 'Trung bình',
        readingMinutes: 3,
        learningGoalVi:
          'Tìm hiểu lý do có bộ nhớ đệm L1/L2/L3 và hai nguyên lý cục bộ trong kiến trúc máy tính.',
        updatedAt: SEED_TIMESTAMP,
        content: `Processor clock speeds have grown far faster than main memory latency, creating a gap often called the memory wall. Fetching data directly from DRAM can stall a CPU core for hundreds of clock cycles, wasting valuable compute capacity.

Computer architects bridge this gap with a cache hierarchy composed of small, ultra-fast SRAM tiers—typically L1, L2, and L3 caches—positioned close to the execution cores. When requested data is found in cache, the CPU achieves a cache hit; otherwise, a cache miss forces a slower fetch from main memory.

Caches work effectively because real programs exhibit locality of reference. Temporal locality means recently accessed data is likely to be used again soon, while spatial locality predicts that memory addresses adjacent to a recent access will be needed next.`,
      },
      {
        id: 'p-tls',
        title: 'Public-Key Cryptography and TLS Handshake',
        category: 'Security',
        difficulty: 'Trung bình',
        readingMinutes: 4,
        learningGoalVi:
          'Hiểu cách kết hợp mã hóa bất đối xứng và đối xứng để bảo vệ dữ liệu trên HTTPS.',
        updatedAt: SEED_TIMESTAMP,
        content: `Securing web traffic over an untrusted public network requires both confidentiality and server authentication. Symmetric encryption is fast for bulk data transfer, but both parties must first share a secret key without letting eavesdroppers intercept it.

Public-key cryptography solves this key distribution problem using a mathematically linked key pair: a public key shared openly and a private key kept strictly secret. During a TLS handshake, the server presents a digital certificate signed by a trusted Certificate Authority to prove its identity.

Once the browser verifies the certificate, both sides negotiate an ephemeral session key using asymmetric key exchange. From that point onward, all HTTP payloads travel encrypted with fast symmetric ciphers, ensuring privacy and integrity against tampering.`,
      },
    ],
    terms: [
      {
        id: 't-asymptotic',
        term: 'asymptotic analysis',
        phonetic: '/ˌæs.ɪmpˈtɒt.ɪk əˈnæl.ə.sɪs/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Phân tích tiệm cận',
        explanationEn:
          'Evaluating an algorithm’s resource usage as the input size approaches infinity.',
        example:
          'Asymptotic analysis ignores hardware differences to focus on growth rate.',
        passageId: 'p-bigo',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-upper-bound',
        term: 'upper bound',
        phonetic: '/ˈʌp.ər baʊnd/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Cận trên (giới hạn tối đa)',
        explanationEn:
          'The maximum growth rate an algorithm will not exceed for sufficiently large inputs.',
        example:
          'Big-O provides an asymptotic upper bound on worst-case execution steps.',
        passageId: 'p-bigo',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-constant-time',
        term: 'constant time',
        phonetic: '/ˈkɒn.stənt taɪm/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Thời gian hằng số O(1)',
        explanationEn:
          'Execution time remains fixed regardless of how large the input dataset becomes.',
        example: 'Reading a single array element by index runs in constant time.',
        passageId: 'p-bigo',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-ologn',
        term: 'O(log n)',
        phonetic: '/oʊ lɒɡ ɛn/',
        partOfSpeech: 'notation',
        meaningVi: 'Độ phức tạp logarit',
        explanationEn:
          'Growth rate where execution steps increase slowly by halving the problem size on each iteration.',
        example: 'Binary search achieves O(log n) worst-case time.',
        passageId: 'p-bigo',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-linear-time',
        term: 'linear time',
        phonetic: '/ˈlɪn.i.ər taɪm/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Thời gian tuyến tính O(n)',
        explanationEn:
          'Running time grows directly in proportion to the input size n.',
        example: 'Scanning an unsorted list from start to finish takes linear time.',
        passageId: 'p-bigo',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-binary-search',
        term: 'binary search',
        phonetic: '/ˈbaɪ.nə.ri sɜːtʃ/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Tìm kiếm nhị phân',
        explanationEn:
          'A divide-and-conquer search on sorted data that halves the remaining search interval each step.',
        example:
          'Binary search locates an item in 1 million sorted records in about 20 steps.',
        passageId: 'p-bigo',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-bottlenecks',
        term: 'bottlenecks',
        phonetic: '/ˈbɒt.əl.neks/',
        partOfSpeech: 'noun (plural)',
        meaningVi: 'Điểm nghẽn cổ chai (nút thắt hiệu năng)',
        explanationEn:
          'Components or algorithms that severely limit overall system throughput or speed.',
        example: 'Nested loops over large datasets often become CPU bottlenecks.',
        passageId: 'p-bigo',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-tcpip',
        term: 'TCP/IP',
        phonetic: '/ˌtiː.siːˈpiː aɪˈpiː/',
        partOfSpeech: 'acronym',
        meaningVi: 'Bộ giao thức truyền tải TCP/IP',
        explanationEn:
          'The foundational suite of communication protocols powering the modern Internet.',
        example: 'Web browsers rely on the TCP/IP suite to exchange HTTP traffic.',
        passageId: 'p-tcp',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-congestion',
        term: 'network congestion',
        phonetic: '/ˈnet.wɜːk kənˈdʒes.tʃən/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Tắc nghẽn mạng',
        explanationEn:
          'Reduced quality of service when a network node or link carries more data than it can handle.',
        example: 'Routers drop excess packets during severe network congestion.',
        passageId: 'p-tcp',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-handshake',
        term: 'three-way handshake',
        phonetic: '/θriː-weɪ ˈhænd.ʃeɪk/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Bắt tay 3 bước',
        explanationEn:
          'The SYN, SYN-ACK, ACK message sequence used by TCP to establish a reliable connection.',
        example:
          'Both client and server synchronize initial sequence numbers during the three-way handshake.',
        passageId: 'p-tcp',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-seq-num',
        term: 'sequence number',
        phonetic: '/ˈsiː.kwəns ˈnʌm.bər/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Số thứ tự gói tin',
        explanationEn:
          'A counter tracking the byte order of transmitted TCP segments for accurate reassembly.',
        example:
          'The receiver uses the sequence number to reorder segments that arrive out of order.',
        passageId: 'p-tcp',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-acknowledgment',
        term: 'acknowledgment',
        phonetic: '/əkˈnɒl.ɪdʒ.mənt/',
        partOfSpeech: 'noun',
        meaningVi: 'Tín hiệu xác nhận đã nhận (ACK)',
        explanationEn:
          'A control signal sent back by the receiver confirming successful delivery of data.',
        example: 'Missing an acknowledgment triggers a TCP retransmission.',
        passageId: 'p-tcp',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-packet-loss',
        term: 'packet loss',
        phonetic: '/ˈpæk.ɪt lɒs/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Mất gói tin',
        explanationEn:
          'Condition where one or more transmitted packets fail to reach their destination.',
        example:
          'High packet loss degrades real-time voice calls and triggers TCP retries.',
        passageId: 'p-tcp',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-isolation',
        term: 'isolation',
        phonetic: '/ˌaɪ.səˈleɪ.ʃən/',
        partOfSpeech: 'noun',
        meaningVi: 'Tính cô lập / cách ly tiến trình',
        explanationEn:
          'Separating processes or transactions so one cannot corrupt or read another’s private state.',
        example: 'Memory isolation ensures one crashed app cannot overwrite the OS kernel.',
        passageId: 'p-vmem',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-paging',
        term: 'paging',
        phonetic: '/ˈpeɪ.dʒɪŋ/',
        partOfSpeech: 'noun',
        meaningVi: 'Phân trang bộ nhớ',
        explanationEn:
          'A memory management scheme that stores and retrieves data in fixed-size blocks from disk and RAM.',
        example: 'Paging avoids external fragmentation in physical RAM.',
        passageId: 'p-vmem',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-page-table',
        term: 'page table',
        phonetic: '/peɪdʒ ˈteɪ.bəl/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Bảng phân trang',
        explanationEn:
          'The OS data structure mapping virtual page numbers to physical RAM frame numbers.',
        example: 'Each process maintains its own page table managed by the kernel.',
        passageId: 'p-vmem',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-page-fault',
        term: 'page fault',
        phonetic: '/peɪdʒ fɔːlt/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Lỗi trang (trang chưa có trong RAM)',
        explanationEn:
          'A hardware trap raised when a program accesses a virtual page not currently loaded in physical RAM.',
        example: 'Handling a page fault requires loading data from SSD or disk into RAM.',
        passageId: 'p-vmem',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-transaction',
        term: 'database transaction',
        phonetic: '/ˈdeɪ.tə.beɪs trænˈzæk.ʃən/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Giao dịch cơ sở dữ liệu',
        explanationEn:
          'A sequence of database operations treated as a single indivisible unit of work.',
        example:
          'Debiting one account and crediting another must happen inside one database transaction.',
        passageId: 'p-acid',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-atomicity',
        term: 'Atomicity',
        phonetic: '/ˌæt.əˈmɪs.ə.ti/',
        partOfSpeech: 'noun',
        meaningVi: 'Tính nguyên tử (tất cả hoặc không gì cả)',
        explanationEn:
          'Guarantee that either all operations in a transaction succeed or none take effect.',
        example: 'Atomicity prevents half-completed bank transfers.',
        passageId: 'p-acid',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-rollback',
        term: 'rollback',
        phonetic: '/ˈrəʊl.bæk/',
        partOfSpeech: 'noun',
        meaningVi: 'Hoàn tác giao dịch',
        explanationEn:
          'Restoring the database to its previous consistent state when a transaction fails.',
        example: 'An error mid-query forces an automatic rollback.',
        passageId: 'p-acid',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-durability',
        term: 'Durability',
        phonetic: '/ˌdjʊə.rəˈbɪl.ə.ti/',
        partOfSpeech: 'noun',
        meaningVi: 'Tính bền vững dữ liệu',
        explanationEn:
          'Guarantee that committed transaction data persists permanently even after power loss.',
        example: 'Write-ahead logs help enforce Durability in PostgreSQL.',
        passageId: 'p-acid',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-latency',
        term: 'memory latency',
        phonetic: '/ˈmem.ər.i ˈleɪ.tən.si/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Độ trễ truy xuất bộ nhớ',
        explanationEn:
          'The time delay between requesting data from memory and receiving the first byte.',
        example: 'DRAM memory latency is hundreds of times slower than L1 cache access.',
        passageId: 'p-cache',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-cache-hit',
        term: 'cache hit',
        phonetic: '/kæʃ hɪt/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Trúng bộ nhớ đệm (tìm thấy trong cache)',
        explanationEn:
          'When requested data is already present in fast cache memory, avoiding slow DRAM lookup.',
        example: 'Sequential array iteration produces a high cache hit rate.',
        passageId: 'p-cache',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-cache-miss',
        term: 'cache miss',
        phonetic: '/kæʃ mɪs/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Trượt cache (phải đọc từ bộ nhớ chậm hơn)',
        explanationEn:
          'Event when requested data is absent from cache, requiring a fetch from a lower memory tier.',
        example: 'Pointer chasing through linked lists frequently causes a cache miss.',
        passageId: 'p-cache',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-temporal-locality',
        term: 'Temporal locality',
        phonetic: '/ˈtem.pər.əl ləʊˈkæl.ə.ti/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Tính cục bộ theo thời gian',
        explanationEn:
          'Principle that recently referenced memory locations are likely to be reused in the near future.',
        example: 'Loop counters exhibit strong temporal locality.',
        passageId: 'p-cache',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-spatial-locality',
        term: 'spatial locality',
        phonetic: '/ˈspeɪ.ʃəl ləʊˈkæl.ə.ti/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Tính cục bộ theo không gian',
        explanationEn:
          'Principle that accessing one memory address increases the likelihood of accessing nearby addresses soon.',
        example: 'Contiguous arrays take full advantage of spatial locality.',
        passageId: 'p-cache',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-symmetric',
        term: 'Symmetric encryption',
        phonetic: '/sɪˈmet.rɪk ɪnˈkrɪp.ʃən/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Mã hóa đối xứng (dùng chung 1 khóa)',
        explanationEn:
          'Encryption method where the same secret key is used to both encrypt and decrypt data.',
        example: 'AES is a widely used symmetric encryption algorithm for TLS traffic.',
        passageId: 'p-tls',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-public-key',
        term: 'Public-key cryptography',
        phonetic: '/ˈpʌb.lɪk kiː krɪpˈtɒɡ.rə.fi/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Mật mã khóa công khai (bất đối xứng)',
        explanationEn:
          'Cryptographic system using a public key for encryption/verification and a private key for decryption/signing.',
        example: 'Public-key cryptography enables secure key exchange over insecure channels.',
        passageId: 'p-tls',
        bookmarked: true,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-certificate',
        term: 'digital certificate',
        phonetic: '/ˈdɪdʒ.ɪ.təl səˈtɪf.ɪ.kət/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Chứng chỉ số',
        explanationEn:
          'An electronic credential issued by a Certificate Authority binding a public key to a verified domain.',
        example: 'Browsers inspect the digital certificate before trusting an HTTPS site.',
        passageId: 'p-tls',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
      {
        id: 't-session-key',
        term: 'session key',
        phonetic: '/ˈseʃ.ən kiː/',
        partOfSpeech: 'noun phrase',
        meaningVi: 'Khóa phiên tạm thời',
        explanationEn:
          'A temporary symmetric key generated for encrypting data during a single communication session.',
        example:
          'An ephemeral session key protects past traffic even if long-term keys leak later.',
        passageId: 'p-tls',
        bookmarked: false,
        createdAt: SEED_TIMESTAMP,
      },
    ],
    notes: [
      {
        id: 'n-bigo-1',
        passageId: 'p-bigo',
        title: 'Tư duy cốt lõi khi dùng Big-O',
        content:
          'Không đo thời gian bằng giây vì phụ thuộc phần cứng. Big-O chỉ quan tâm tốc độ tăng số phép tính theo kích thước đầu vào n và bỏ qua hằng số.',
        keyPoints: [
          'O(1): Truy cập trực tiếp qua chỉ số mảng.',
          'O(n): Duyệt tuyến tính danh sách chưa sắp xếp.',
          'O(log n): Tìm kiếm nhị phân nhờ chia đôi không gian tìm kiếm.',
        ],
        createdAt: SEED_TIMESTAMP,
        updatedAt: SEED_TIMESTAMP,
      },
      {
        id: 'n-tcp-1',
        passageId: 'p-tcp',
        title: 'Cách TCP khắc phục điểm yếu của IP',
        content:
          'IP chỉ giao gói tin theo kiểu best-effort nên dễ mất hoặc sai thứ tự. TCP bổ sung bắt tay 3 bước, đánh số thứ tự (sequence number) và phản hồi ACK để truyền lại nếu hết thời gian chờ.',
        keyPoints: [
          'Three-way handshake (SYN / ACK) thiết lập kết nối.',
          'Timer hết hạn mà chưa có ACK -> gửi lại gói và giảm tốc độ truyền.',
        ],
        createdAt: SEED_TIMESTAMP,
        updatedAt: SEED_TIMESTAMP,
      },
    ],
    questions: [
      {
        id: 'q-bigo-1',
        passageId: 'p-bigo',
        type: 'qa',
        prompt:
          'Tại sao không dùng số giây chạy thực tế để so sánh độ phức tạp của hai thuật toán?',
        answer:
          'Vì thời gian chạy theo giây bị ảnh hưởng bởi tốc độ phần cứng và các tác vụ nền khác nhau. Phân tích tiệm cận (Big-O) đánh giá tốc độ tăng số bước theo kích thước đầu vào n.',
        mastered: false,
        createdAt: SEED_TIMESTAMP,
        updatedAt: SEED_TIMESTAMP,
      },
      {
        id: 'q-bigo-2',
        passageId: 'p-bigo',
        type: 'mcq',
        prompt:
          'Thuật toán Binary Search trên mảng đã sắp xếp đạt độ phức tạp thời gian nào?',
        answer:
          'Vì mỗi bước chia đôi không gian tìm kiếm nên độ phức tạp là O(log n).',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        correctOptionIndex: 1,
        mastered: true,
        createdAt: SEED_TIMESTAMP,
        updatedAt: SEED_TIMESTAMP,
      },
      {
        id: 'q-tcp-1',
        passageId: 'p-tcp',
        type: 'qa',
        prompt: 'Sequence number trong TCP dùng để giải quyết vấn đề gì?',
        answer:
          'Giúp bên nhận sắp xếp và ghép lại các đoạn dữ liệu (segments) đúng thứ tự ban đầu dù gói tin IP đến lệch thứ tự.',
        mastered: false,
        createdAt: SEED_TIMESTAMP,
        updatedAt: SEED_TIMESTAMP,
      },
    ],
    trash: [],
  };
}

export const INITIAL_STUDIO_STATE: StudioState = createSeedState();
