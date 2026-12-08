export interface DayPromptDetail {
  prerequisite: string;
  realWorldUse: string;
  visualGuide: string;
  javaFocus: string;
  timeComplexity: string;
  spaceComplexity: string;
  mistakes: string[];
  quizFocus: string[];
}

function d(
  prerequisite: string,
  realWorldUse: string,
  visualGuide: string,
  javaFocus: string,
  timeComplexity: string,
  spaceComplexity: string,
  mistakes: string[],
  quizFocus: string[]
): DayPromptDetail {
  return {
    prerequisite,
    realWorldUse,
    visualGuide,
    javaFocus,
    timeComplexity,
    spaceComplexity,
    mistakes,
    quizFocus,
  };
}

export const DAY_PROMPT_DETAILS: Record<number, DayPromptDetail> = {
  // Phase 1: Java Fundamentals (Days 1–10)
  1: d(
    'None — starting from absolute zero.',
    'Write-Once-Run-Anywhere backend services compiled to bytecode once and executed on Linux/Windows/macOS JVMs.',
    'Draw the pipeline diagram: `Hello.java` --(`javac`)--> `Hello.class` (bytecode) --(`JVM ClassLoader + Interpreter/JIT`)--> Machine Output, and label JDK vs JRE vs JVM boxes.',
    'Write `public class Main` with `public static void main(String[] args)` and `System.out.println(...)`, plus a simple fixed array copy loop for #1929.',
    'O(n) for simple array traversal (#1929)',
    'O(n) output array',
    [
      'File name not matching the `public class` name causing javac compile failure.',
      'Confusing JRE (runtime libraries + JVM) with JDK (JRE + compiler `javac` and dev tools).',
      'Missing semicolon `;` or wrong `main` method signature (`String[] args`).',
    ],
    [
      'What are the exact roles of JDK, JRE, and JVM when running a Java file?',
      'What happens at compile time (`javac`) vs runtime (`java`)?',
    ]
  ),
  2: d(
    'Day 1: Java program structure, compilation (`javac`), and execution (`java`).',
    'Financial/sensor data representation choosing `int` vs `long` vs `double` accurately and reading user/CLI input safely.',
    'Memory size box comparison table of all 8 primitive types (1B–8B), implicit widening vs explicit narrowing truncation trace, and `Scanner` input token flow.',
    'Declare primitive variables cleanly, apply `(type)` narrowing casts safely, check `/` vs `%` integer division rules, and read integers via `Scanner`.',
    'O(1) arithmetic & casting operations',
    'O(1) scalar variables',
    [
      'Integer division truncation (`5 / 2 == 2` instead of `2.5`).',
      'Losing precision on implicit overflow (`int a = 100000 * 100000` before assigning to `long`).',
      'Forgetting `Scanner.nextLine()` newline consumption after `nextInt()`.',
    ],
    [
      'Why does `int x = 1_000_000 * 1_000_000;` overflow before widening to `long`?',
      'What is the difference between `=` assignment, `==` equality, and `%` remainder?',
    ]
  ),
  3: d(
    'Day 2: Variables, primitive types, relational/logical operators, and I/O.',
    'Routing HTTP status codes, tax bracket rules, and multi-branch UI state transitions.',
    'Decision flowchart branching trace showing order of `if / else-if / else` checks (`% 15 == 0` BEFORE `% 3 == 0`) and `switch` jump labels.',
    'Structure ordered `if / else-if / else` chains (checking combined divisibility `i % 3 == 0 && i % 5 == 0` first) and clean `switch` cases with `break`.',
    'O(n) loop over 1..n (#412) / O(log n) step halving (#1342)',
    'O(1) extra space',
    [
      'Checking `i % 3 == 0` before `i % 15 == 0` in FizzBuzz so multiples of 15 never reach `"FizzBuzz"`.',
      'Omitting `break;` inside traditional `switch` causing unintentional fall-through.',
      'Confusing bitwise `&` with logical short-circuit `&&`.',
    ],
    [
      'Why does condition order matter in mutually overlapping `else-if` chains?',
      'When is `switch` cleaner or more restrictive than `if/else-if` in Java?',
    ]
  ),
  4: d(
    'Day 3: Conditional statements and modulo/division operators.',
    'Retry loops, pagination batches, streaming digit parsers, and menu-driven CLI programs.',
    'Iteration trace table for `while (x > 0)` showing `digit = x % 10`, `rev = rev * 10 + digit`, `x /= 10` step-by-step for `121` and `-123`.',
    'Trace `for`, `while`, and `do-while` loops, handle negative numbers, and guard integer overflow (`rev > Integer.MAX_VALUE / 10`) before multiplying by 10.',
    'O(log10(x)) per number (proportional to digit count)',
    'O(1)',
    [
      'Off-by-one loop bounds (`i <= n` vs `i < n`) and infinite `while` loops without updating loop state.',
      'Mutating original `x` during palindrome reversal without saving `original = x`.',
      'Overflowing `int` in Reverse Integer (#7) before checking bounds.',
    ],
    [
      'Why must Reverse Integer check overflow *before* computing `rev * 10 + pop`?',
      'When does `do-while` differ from `while`?',
    ]
  ),
  5: d(
    'Day 4: Loops, variables, and scalar control flow.',
    'Reusable validation helpers, clean service methods, and overloaded API wrappers without code duplication.',
    'Stack-frame box diagram showing caller `main` passing a copy of a primitive value vs reference copy into a helper method, plus local variable scope lifetimes.',
    'Write modular helper methods (`private static` / instance methods), overload method signatures with different parameter lists, and explain pass-by-value strictly.',
    'O(log10(n)) for digit helpers / O(1) method dispatch',
    'O(1) stack frame overhead',
    [
      'Believing Java passes primitives or object variables by reference rather than pass-by-value.',
      'Trying to overload methods solely by changing return type (compile error).',
      'Shadowing parameters or accessing loop-local variables outside `{ ... }` block scope.',
    ],
    [
      'How does Java resolve overloaded methods at compile time?',
      'If a method reassigns `int x = 99;`, why does the caller variable stay unchanged?',
    ]
  ),
  6: d(
    'Day 5: Methods, loops, and indexing syntax.',
    'Storing fixed sensor buffers, lookup tables, RGB pixel grids, and sequential telemetry.',
    'Contiguous heap block diagram (`index 0..n-1`), shifting elements right during insertion at `pos` and shifting elements left during deletion.',
    'Allocate `new int[n]`, traverse forwards (`0..n-1`) and backwards (`n-1..0`), perform index update, right-shift insert, and left-shift delete in a logical capacity-tracked array.',
    'O(1) random read/update; O(n) insertion/deletion shift',
    'O(1) auxiliary (in-place)',
    [
      'Indexing `arr[arr.length]` causing `ArrayIndexOutOfBoundsException`.',
      'Shifting left-to-right during insertion and overwriting uncopied elements before moving them.',
      'Confusing logical element count (`size`) with backing `arr.length`.',
    ],
    [
      'Why is array index access `arr[i]` O(1) while mid-array insertion is O(n)?',
      'In what loop direction must you shift elements when inserting into an array?',
    ]
  ),
  7: d(
    'Day 6: 1D array declaration, traversal, and in-place updating.',
    'Financial running totals, leaderboard row sums, and zero-compaction stream filters.',
    'Index table tracking slow non-zero write pointer `k` vs fast scan pointer `i` on `[0, 1, 0, 3, 12]` during Move Zeroes (#283).',
    'Accumulate prefix sums into `ans[i]` (#1480), sum rows of `int[][] accounts` (#1672), and compact non-zeros forward in one pass before zero-filling (#283).',
    'O(n) (or O(m * n) for 2D grid)',
    'O(1) auxiliary space in-place',
    [
      'Swapping/moving zeroes in a way that breaks relative order of non-zero elements.',
      'Skipping element re-check or overwriting `nums[i]` when `k == i`.',
      'Resetting `rowSum = 0` outside instead of inside the outer row loop in Richest Customer Wealth.',
    ],
    [
      'How does keeping a write pointer `k` compact zeroes in O(n) time and O(1) space?',
      'Why can Running Sum (#1480) overwrite `nums[i] += nums[i - 1]` safely in-place?',
    ]
  ),
  8: d(
    'Day 7: Array traversal and character-array indexing intuition.',
    'Log builders, JSON serializers, URL sanitizers, and token parsers avoiding quadratic string churn.',
    'String Pool vs Heap memory diagram comparing `s1 == s2` vs `.equals()` and showing how `s += ch` allocates `O(n^2)` temporary copies vs single `StringBuilder` buffer.',
    'Use `charAt`, `substring`, `equals`, `toCharArray()`, and `StringBuilder` (`append`, `reverse`, `toString`) cleanly in loops.',
    'O(n) with `StringBuilder` (vs O(n^2) repeated `+`)',
    'O(n) buffer space',
    [
      'Comparing two Java Strings using `==` instead of `.equals()`.',
      'Concatenating Strings with `+=` inside a loop.',
      'Forgetting `substring(start, end)` excludes `end` (`end` is exclusive).',
    ],
    [
      'Why are Java `String` objects immutable, and how does `StringBuilder` avoid quadratic copying?',
      'When can `s1 == s2` return `false` even when `s1.equals(s2)` is `true`?',
    ]
  ),
  9: d(
    'Day 8: Java `String`, `StringBuilder`, and `char` ASCII mapping.',
    'Text normalization, anagram grouping in search, and punctuation-insensitive palindrome checkers.',
    'Dual-pointer trace (`l`, `r`) skipping non-alphanumerics on `"A man, a plan..."` (#125) and 26-bucket `freq[ch - \'a\']` net-zero bar diagram (#242).',
    'Count lowercase letter deltas via `int[26]`, skip punctuation cleanly via `Character.isLetterOrDigit` + `Character.toLowerCase`, and reverse `char[]` with two pointers.',
    'O(n) single/dual linear pass',
    'O(1) for `int[26]` / two pointers (O(n) if allocating `char[]`)',
    [
      'Using `s.length() == t.length()` mismatch only at the end instead of early returning.',
      'Forgetting case folding (`Character.toLowerCase`) or punctuation skipping in Valid Palindrome (#125).',
      'Subtracting `\'a\'` on uppercase/non-lowercase characters without checking.',
    ],
    [
      'Compare O(n log n) sorting vs O(n) 26-letter frequency array for Valid Anagram.',
      'How can Valid Palindrome avoid allocating any filtered String copy?',
    ]
  ),
  10: d(
    'Days 1–9: Java syntax, methods, arrays, and strings.',
    'Designing modular domain objects (ParkingLot, BankAccount, PaymentStrategy) in backend engineering.',
    'UML-style ASCII class box showing fields (`private`), constructor initialization, inheritance (`extends`), interface polymorphism, and dynamic dispatch.',
    'Implement encapsulated classes with constructors, getters/setters, method overriding (`@Override`), abstract classes vs interfaces, and `ParkingSystem` (#1603).',
    'O(1) slot check / O(1) method dispatch',
    'O(1) per object instance state',
    [
      'Exposing mutable fields directly as `public` instead of private encapsulation.',
      'Confusing compile-time overloading with runtime polymorphic overriding.',
      'Omitting `super(...)` constructor chaining when extending parent classes with no default constructor.',
    ],
    [
      'Explain all 4 OOP pillars (Encapsulation, Inheritance, Polymorphism, Abstraction) with Java examples.',
      'When do you choose an `interface` over an `abstract class` in Java?',
    ]
  ),

  // Phase 2: Arrays and Problem-Solving Patterns (Days 11–25)
  11: d(
    'Phase 1: Java loops, arrays, and methods.',
    'Evaluating database queries, backend endpoints, and API scalability before writing code under `n <= 10^5` SLAs.',
    'Growth curve comparison table (`O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n)`) and operation count table at `n = 10^3, 10^5, 10^7`.',
    'Measure nested loop iterations (`n * (n-1)/2` -> `O(n^2)`), sequential independent loops (`O(n + m)`), halving loops (`O(log n)`), and solve #1431 in O(n).',
    'O(n) optimal scan',
    'O(n) output / O(1) auxiliary',
    [
      'Dropping linear work or conflating `O(n + m)` into `O(n^2)`.',
      'Counting input/output array inside "auxiliary space" vs excluding it clearly.',
      'Assuming `O(n^2)` passes when `n <= 10^5`.',
    ],
    [
      'Distinguish Big O (upper), Big Omega (lower), and Big Theta (tight) bounds cleanly.',
      'Given `n <= 10^5`, why does `O(n log n)` pass while `O(n^2)` fails TLE?',
    ]
  ),
  12: d(
    'Day 11: Asymptotic Big-O time and space analysis.',
    'Dashboard KPI metrics (peak, runner-up, duplicate ID pair counts) computed in one stream scan.',
    'Single-pass variable update table (`largest`, `secondLargest`) showing updates when `num > largest` vs `num > secondLargest && num != largest`.',
    'Compute min, max, distinct second largest (`Integer.MIN_VALUE` / long sentinel), and frequency pair counts `count += freq[val]++` (#1512) without sorting.',
    'O(n) single pass',
    'O(1) for extremes / O(U) for frequency array',
    [
      'Failing to ignore duplicates of the largest element when updating `secondLargest`.',
      'Initializing `max = 0` when the array can contain all negative integers.',
      'Double-counting `(i, j)` pairs (`count += totalFreq` instead of incrementing online or `f*(f-1)/2`).',
    ],
    [
      'How do you find the second largest *distinct* element if all elements might be equal or negative?',
      'Why does updating `pairs += count[x]++` count `(i < j)` combinations accurately?',
    ]
  ),
  13: d(
    'Days 11–12: Single-pass array scanning and Big-O bounds.',
    'Sorted pair lookup and maximum-width reservoir/histogram container sizing in O(1) space.',
    'Converging pointer trace (`l = 0`, `r = n - 1`) showing `sum > target -> r--`, `sum < target -> l++` on Two Sum II (#167) and moving the shorter wall on #11.',
    'Implement `while (l < r)` converging pointer loops avoiding integer sum overflow and prove greedy movement of the shorter height pointer in Container With Most Water.',
    'O(n) single sweep',
    'O(1) auxiliary space',
    [
      'Moving the taller pointer instead of the shorter pointer in Container With Most Water (#11).',
      'Returning 0-based indices instead of 1-based indices in Two Sum II (#167).',
      'Using `while (l <= r)` when two *distinct* elements are required.',
    ],
    [
      'Prove why discarding the shorter wall in Container With Most Water never misses the global maximum area.',
      'Why does opposite-direction Two Sum II require the array to be sorted?',
    ]
  ),
  14: d(
    'Day 13: Pointer movement invariants in arrays.',
    'In-place log compaction, deduplicating sorted streams without allocating extra buffers.',
    'Same-direction `slow` (write frontier) and `fast` (read scanner) trace table across `[0, 0, 1, 1, 2]`.',
    'Advance `fast` every step; only write `nums[slow++] = nums[fast]` when condition passes (`nums[fast] != nums[slow - 1]` for #26 or `nums[fast] != val` for #27).',
    'O(n) single pass',
    'O(1) in-place',
    [
      'Incrementing `slow` unconditionally or comparing `nums[i] == nums[i+1]` off the end.',
      'Returning array length instead of unique/valid element count `slow`.',
      'Failing on empty arrays (`nums.length == 0`) or 1-element arrays.',
    ],
    [
      'How does same-direction `slow/fast` partitioning achieve O(1) space compaction?',
      'How would you generalize Remove Duplicates (#26) to allow at most 2 duplicates (#80)?',
    ]
  ),
  15: d(
    'Day 12: Cumulative sums and array indexing.',
    'O(1) analytical range queries over static time-series metrics and cumulative balance checks.',
    '1-indexed `prefix[0..n]` box diagram demonstrating `sumRange(l, r) = prefix[r + 1] - prefix[l]` eliminating `if (l == 0)` branches.',
    'Precompute `int[] prefix = new int[n + 1]` in `NumArray` (#303) and solve Pivot Index (#724) comparing `leftSum == totalSum - leftSum - nums[i]` in O(1) space.',
    'O(n) build / O(1) per query',
    'O(n) prefix array (O(1) for Pivot Index)',
    [
      'Off-by-one boundary bug in `prefix[r] - prefix[l]` forgetting `- prefix[l - 1]` or 1-padding.',
      'Computing `rightSum` via nested sum loop instead of `totalSum - leftSum - nums[i]`.',
      'Checking index order in Pivot Index (must return leftmost pivot).',
    ],
    [
      'Why does padding `prefix` with `prefix[0] = 0` simplify `sumRange(l, r)`?',
      'How do you update/check Pivot Index without allocating any prefix array?',
    ]
  ),
  16: d(
    'Day 15: Prefix sum equations and cumulative invariants.',
    'Counting exact budget/revenue sub-windows with negative adjustments, and excluded-self feature scaling.',
    'Trace table of `{prefixSum -> count}` for `nums = [1, 1, 1], k = 2` seeded with `{0: 1}` (#560) + left-product & right-product pass trace (#238).',
    'Combine `Map<Integer, Integer>` with running `sum` checking `sum - k` BEFORE `put` (#560), and sweep prefix/suffix products into `ans[]` without division (#238).',
    'O(n) average time',
    'O(n) HashMap (#560) / O(1) extra excluding output (#238)',
    [
      'Forgetting `prefixCount.put(0, 1)` so subarrays starting at index 0 are missed.',
      'Updating `prefixCount` BEFORE reading `sum - k` (breaks when `k == 0`).',
      'Using `/` division in Product Except Self (crashes on array zeros).',
    ],
    [
      'Why does Sliding Window fail Subarray Sum Equals K when negatives exist, while Prefix Sum + HashMap works?',
      'How does Product of Array Except Self achieve O(1) extra space without division?',
    ]
  ),
  17: d(
    'Day 11 & Day 16: Hash-based O(1) lookup intuition.',
    'Unique visitor tracking, blocklist checks, and deduplicating search tag intersections.',
    'Set insertion/membership flow trace showing early exit on `Contains Duplicate` (#217) and filtering unique common items in `#349`.',
    'Use `HashSet<Integer>` (`add` returns `false` if already present, `contains`, `remove`) for clean O(n) duplicate detection and set intersection.',
    'O(n) average time',
    'O(n) HashSet storage',
    [
      'Checking `set.contains(x)` before `set.add(x)` when `if (!set.add(x))` does both in one lookup.',
      'Returning duplicate intersections in `#349` instead of unique shared elements.',
      'Forgetting `equals`/`hashCode` contracts if storing custom objects in a `HashSet`.',
    ],
    [
      'What does `HashSet.add(x)` return, and how is `HashSet` backed internally in Java?',
      'Compare O(n log n) sort vs O(n) `HashSet` for Intersection of Two Arrays.',
    ]
  ),
  18: d(
    'Day 17: Hashing fundamentals and `HashSet` usage.',
    'In-memory indexing, O(1) key-value caches, and single-pass pair/frequency lookups.',
    'HashMap step-by-step state trace `{num -> index}` on `nums = [2, 7, 11, 15], target = 9` showing complement check before insertion.',
    'Master `getOrDefault`, `containsKey`, `put`, `remove`, checking `target - nums[i]` BEFORE `map.put(nums[i], i)` (#1), and 2-pass frequency lookup (#387).',
    'O(n) average time',
    'O(n) map space',
    [
      'Inserting `nums[i]` before checking `target - nums[i]` (causes element to pair with itself).',
      'Using `map.get(k) + 1` without `getOrDefault(k, 0)` causing `NullPointerException`.',
      'Iterating map keys instead of string order in First Unique Character (#387) when order matters.',
    ],
    [
      'Why must Two Sum query the HashMap before inserting the current element?',
      'How do `getOrDefault` and `merge` make Java frequency maps concise?',
    ]
  ),
  19: d(
    'Day 18: HashMap operations (`get`, `put`, `remove`) and bucket hashing.',
    'Understanding Java `HashMap` performance guarantees, DoS collision attacks, and load-factor tuning.',
    'Array of buckets diagram comparing Separate Chaining (linked nodes in bucket `hash % cap`) vs Linear Probing (`(idx + 1) % cap` open slots) + rehash doubling at `size / cap > 0.75`.',
    'Implement `MyHashMap` (#706) using `Node[] buckets` array with modular index `Math.floorMod(key, cap)` / `key % cap`, linked chaining, update, and unlink on `remove`.',
    'O(1) average (O(n) worst-case collision chain)',
    'O(capacity + n)',
    [
      'Allowing duplicate keys inside the same bucket chain instead of updating existing node `val`.',
      'Forgetting head-of-chain special case or dummy node when removing a key from a bucket.',
      'Neglecting negative key hashing (`(key % cap + cap) % cap`) or triggering unbounded collision chains without resizing.',
    ],
    [
      'Compare Separate Chaining vs Linear Probing (memory, clustering, deletion handling).',
      'Why does Java `HashMap` trigger resizing at load factor 0.75 and convert long chains into balanced trees in Java 8+?',
    ]
  ),
  20: d(
    'Day 15: Contiguous subarrays and window sum updates.',
    'Real-time moving averages over the last `k` telemetry ticks and CPU load windows.',
    'Sliding bracket diagram over `[1, 12, -5, -6, 50, 3]`, `k = 4`: highlight adding `nums[i]` and subtracting `nums[i - k]` in O(1) per shift.',
    'Compute initial first-`k` sum cleanly, then loop `i = k` to `n - 1` updating `windowSum += nums[i] - nums[i - k]` without inner re-summing.',
    'O(n) single pass',
    'O(1) auxiliary space',
    [
      'Initializing `maxSum = 0` when all k-averages can be negative (use first window sum!).',
      'Computing `double avg = maxSum / k;` via integer division instead of `(double) maxSum / k`.',
      'Off-by-one when subtracting outgoing element (`nums[i - k]` vs `nums[i - k + 1]`).',
    ],
    [
      'How does fixed-size Sliding Window eliminate the `k` inner loop from O(n*k) to O(n)?',
      'Why should `maxSum` start at the first window sum rather than 0?',
    ]
  ),
  21: d(
    'Day 20: Fixed-size sliding window pointer mechanics.',
    'Longest unique session tokens and smallest batch exceeding a threshold sum.',
    'Expand-right / shrink-left trace table showing `windowSum >= target` `while` shrinkage on `[2, 3, 1, 2, 4, 3]` (#209) and character index jump on `"abcabcbb"` (#3).',
    'Write standard expand (`r++`) + `while (invalid/satisfied)` shrink (`l++`) templates using `int[128]` / `HashMap` and positive-sum monotonic shrink.',
    'O(n) amortized (each index visited at most twice)',
    'O(1) ASCII array / O(min(n, alphabet)) map',
    [
      'Jumping `left = seen.get(ch) + 1` backward without `Math.max(left, prev + 1)`.',
      'Initializing `minLen = 0` instead of `Integer.MAX_VALUE` in Minimum Size Subarray Sum (#209).',
      'Trying Variable Sliding Window on arrays containing negative numbers.',
    ],
    [
      'Why is the nested `while (invalid)` loop still O(n) total runtime rather than O(n^2)?',
      'Contrast "longest valid window" (`while (invalid) shrink`) vs "shortest valid window" (`while (valid) shrink & record`).',
    ]
  ),
  22: d(
    'Day 21: Variable sliding windows and character frequency counts.',
    'DNA substring permutation matching and bounded distinct-category stream buffering.',
    'Window size `s1.length()` fixed character-count diff trace on `s1="ab", s2="eidbaooo"` (#567) + `{fruitType -> count}` `while (map.size() > 2)` shrink trace (#904).',
    'Maintain `int[26]` window diffs with `matches == 26` counter (#567) and `Map<Integer, Integer>` removing keys cleanly when count reaches `0` (#904).',
    'O(n)',
    'O(1) fixed alphabet / distinct map <= 3',
    [
      'Leaving `0`-count entries inside the `HashMap` so `map.size()` stays > 2 prematurely.',
      'Re-comparing all 26 frequency buckets every step when `matches == 26` updates in O(1).',
      'Missing `s1.length() > s2.length()` early return guard.',
    ],
    [
      'Why must keys with count `0` be removed from the distinct-element frequency map?',
      'Compare O(26 * n) bucket check vs O(n) `matches` counter in Permutation in String.',
    ]
  ),
  23: d(
    'Day 11 & Day 20: Subarray tracking in linear scans.',
    'Peak profit window detection and consecutive positive/negative gain streaks.',
    'Element-by-element table comparing `curSum = max(num, curSum + num)` on `[-2, 1, -3, 4, -1, 2, 1]` (#53) and tracking BOTH `curMax` and `curMin` on `[-2, 3, -4]` (#152).',
    'Reset `cur` cleanly to `nums[i]` when `cur + nums[i] < nums[i]`, track `best = nums[0]` for all-negative safety, and swap/save `curMax` before updating `curMin` in #152.',
    'O(n)',
    'O(1)',
    [
      'Setting `best = 0` so all-negative inputs like `[-5, -2]` wrongly return `0` instead of `-2`.',
      'Forgetting `curMin` in Maximum Product Subarray where two negatives multiply into a maximum.',
      'Overwriting `curMax` before computing `curMin` (save `tmpMax` first!).',
    ],
    [
      'Explain Kadane’s decision rule in one sentence: extend vs restart at `nums[i]`.',
      'Why does Maximum Product Subarray require tracking `curMin` alongside `curMax`?',
    ]
  ),
  24: d(
    'Day 6 & Phase 2: 2D array row/column indexing.',
    'Image pixel convolution grids, spreadsheet zero propagation, and game boards.',
    'Matrix index coordinate diagram highlighting primary `(i, i)` vs secondary `(i, n - 1 - i)` intersection check, and first-row/col zero markers for Set Matrix Zeroes (#73).',
    'Deduct overlapping center element `n % 2 == 1` once (#1572) and record zero rows/cols in row 0 + col 0 + `col0` flag (#73) before zeroing backward/inner cells.',
    'O(n) diagonal (#1572) / O(m * n) matrix (#73)',
    'O(1) in-place auxiliary space',
    [
      'Counting the center cell twice in odd-sized `Matrix Diagonal Sum` (#1572).',
      'Zeroing cells immediately during discovery scan in `#73`, corrupting remaining row/col flags.',
      'Confusing `mat.length` (rows) with `mat[0].length` (columns) on non-square matrices.',
    ],
    [
      'How does Set Matrix Zeroes achieve O(1) extra space without corrupting unvisited cells?',
      'When do primary and secondary diagonals share a cell?',
    ]
  ),
  25: d(
    'Phase 2 Days 11–24: Arrays, Two Pointers, Prefix Sum, Hashing, Sliding Window, Kadane & Matrices.',
    'Image rotation pipelines (Transpose + Mirror) and cyclic matrix ring traversal in rendering engines.',
    '4-boundary box diagram (`top`, `bottom`, `left`, `right`) shrinking inward on Spiral Matrix (#54), plus Transpose `(i, j) <-> (j, i)` then row reverse on Rotate Image (#48).',
    'Guard `if (top <= bottom)` and `if (left <= right)` on single-row/single-col spirals (#54), and implement strictly upper-triangle swap (`j = i + 1..n-1`) before reversing rows (#48).',
    'O(m * n)',
    'O(1) auxiliary space',
    [
      'Re-traversing bottom or left edge on odd non-square spiral matrices without `top <= bottom` / `left <= right` checks.',
      'Looping `j = 0..n-1` in Transpose which swaps every pair TWICE leaving matrix unchanged.',
      'Mixing clockwise rotation (`transpose + reverse rows`) with counter-clockwise.',
    ],
    [
      'Prove how Transpose + Row Reverse produces an exact 90-degree clockwise matrix rotation.',
      'Which Phase 2 pattern applies when asked for: (a) subarray sum with negatives vs (b) longest window with <= K distinct chars?',
    ]
  ),

  // Phase 3: Searching and Sorting (Days 26–35)
  26: d(
    'Phase 2: Indexed array traversal and O(log n) intuition.',
    'Dictionary lookup, database B-tree index search, and sorted catalog pagination.',
    'Interval halving trace (`[lo, mid, hi]`) on `[-1, 0, 3, 5, 9, 12], target = 9` contrasting O(n) linear steps vs 2 steps of Binary Search.',
    'Write inclusive `while (lo <= hi)` Binary Search using overflow-safe `int mid = lo + (hi - lo) / 2;`.',
    'O(n) Linear / O(log n) Binary Search',
    'O(1)',
    [
      'Writing `(lo + hi) / 2` which overflows signed 32-bit `int`.',
      'Using `while (lo < hi)` with `return -1` skipping the final `lo == hi` element.',
      'Forgetting Binary Search strictly requires monotonic/sorted order.',
    ],
    [
      'Why does `lo + (hi - lo) / 2` avoid integer overflow while returning the same midpoint?',
      'Why does `hi = mid - 1` and `lo = mid + 1` guarantee termination on `[lo, hi]`?',
    ]
  ),
  27: d(
    'Day 26: Standard Binary Search.',
    'Sorted UI insertion indexing and bisecting regression commits (`git bisect`).',
    'Boundary trace showing `lo` landing exactly at the insertion index when `while (lo <= hi)` terminates (#35), plus `FFFTTTT` boolean boundary diagram (#278).',
    'Implement both iterative (`O(1)` space) and recursive (`O(log n)` stack) binary search, returning `lo` cleanly on miss (#35) and tightening `hi = mid` when `isBadVersion(mid)` is true (#278).',
    'O(log n)',
    'O(1) iterative / O(log n) recursive stack',
    [
      'Using recursive `O(log n)` stack when `O(1)` iterative works identically with no call overhead.',
      'Moving `hi = mid - 1` on `isBadVersion(mid) == true` and discarding the very first bad version!',
      'Infinite loop when setting `lo = mid` with floor division.',
    ],
    [
      'At loop termination of `while (lo <= hi)`, what does `lo` always represent in Search Insert Position?',
      'Compare iterative vs recursive Binary Search in Java (space & stack risk).',
    ]
  ),
  28: d(
    'Day 27: Boundary convergence in Binary Search.',
    'Counting duplicate record ranges in sorted SQL/log tables in logarithmic time.',
    'Two-pass trace on `[5, 7, 7, 8, 8, 10], target = 8`: Pass 1 records `ans = mid` and keeps pushing `hi = mid - 1` (leftmost); Pass 2 pushes `lo = mid + 1` (rightmost).',
    'Write unified `findBound(nums, target, boolean findFirst)` helper returning `-1` cleanly when missing (#34).',
    'O(log n)',
    'O(1)',
    [
      'Falling back to an O(n) `while (nums[l] == target) l--` scan around mid, degrading worst-case to O(n).',
      'Returning `findBound` index without verifying `nums[idx] == target`.',
      'Duplicating nearly identical left/right functions instead of parameterizing cleanly.',
    ],
    [
      'Why does scanning outward linearly from `mid` break the O(log n) worst-case requirement?',
      'How do lower bound (`>= target`) and upper bound (`> target`) compute element frequency in O(log n)?',
    ]
  ),
  29: d(
    'Day 28: Lower bound binary search on monotonic spaces.',
    'Auto-scaling server throughput, shipping fleet sizing, and job deadline scheduling.',
    'Answer-space monotonic line `[1 ... maxPile]` mapped to boolean `canFinish(k)` -> `[F, F, F, T, T, T]` locating the first `T` cleanly (#875 / #1011).',
    'Compute exact `[lo, hi]` bounds (`max(weights)` .. `sum(weights)` for #1011), write `boolean canFinish(mid)`, and compute `ceil(pile / k)` safely as `(pile + k - 1) / k` with `long` hour accumulator.',
    'O(n log(Range))',
    'O(1)',
    [
      'Choosing `lo = 0` speed in Koko causing divide-by-zero, or `lo < max(weights)` in Ship Packages.',
      'Summing hours as `int` instead of `long` in Koko when `h` and piles are large.',
      'Using floating point `Math.ceil((double) p / k)` where integer ceiling avoids precision issues.',
    ],
    [
      'How do you identify exact `[lo, hi]` search bounds for a new Binary Search on Answer problem?',
      'Why does Binary Search work here even though the input piles aren’t sorted?',
    ]
  ),
  30: d(
    'Day 26 & Day 28: Binary Search bounds and halving invariants.',
    'Searching log segments split across circular rotation boundaries.',
    'Two sorted segments visualization (`/ /` around pivot) checking `nums[lo] <= nums[mid]` (left half sorted) vs right half sorted (#33 / #153).',
    'Determine strictly which half is sorted (`<=` handles 2-element midpoint `lo == mid`), check whether `target` sits in `[lo..mid)` or `(mid..hi]`, and update `ans = min(ans, ...)` in #153.',
    'O(log n) distinct elements',
    'O(1)',
    [
      'Writing `nums[lo] < nums[mid]` instead of `<=`, failing 2-element rotated subarrays `[3, 1]`.',
      'Checking target inside the *unsorted* half rather than the verified sorted half.',
      'Ignoring rotation pivot edge case when the array is already rotated `0` times (strictly sorted).',
    ],
    [
      'Why is `nums[lo] <= nums[mid]` critical when `lo + 1 == hi`?',
      'How do duplicates (#81) change worst-case runtime from O(log n) to O(n)?',
    ]
  ),
  31: d(
    'Phase 1–2: Nested loops and element swapping in arrays.',
    'Insertion Sort as the small-subarray finisher inside Java `Arrays.sort` / Python TimSort.',
    'Pass-by-pass bar comparison tables contrasting adjacent Bubble swaps, min-index Selection swaps, and Insertion left-shifting.',
    'Code Bubble Sort (with early `swapped` stop), Selection Sort (min swap per pass), and Insertion Sort from scratch in Java, noting stability and adaptive best case.',
    'O(n^2) worst/average; O(n) best for Bubble (early exit) & Insertion',
    'O(1) in-place',
    [
      'Using `<` vs `<=` incorrectly during shift comparisons, breaking Selection/Insertion stability.',
      'Forgetting inner loop shrink `- i` in Bubble Sort.',
      'Confusing Insertion Sort (building sorted prefix via shifts) with Selection Sort (picking global min).',
    ],
    [
      'Compare Bubble, Selection, and Insertion Sort across Best/Worst time and Stability.',
      'Why does TimSort use Insertion Sort on subarrays of length < 32?',
    ]
  ),
  32: d(
    'Day 31 & Basic Recursion intuition: Divide and conquer merging.',
    'External disk merge sorting and Java `Arrays.sort(Object[])` TimSort stable object sorting.',
    'Recursion split tree (`[5,2,3,1]` -> `[5,2] [3,1]` -> singletons) + bottom-up 2-pointer merge box trace.',
    'Implement `mergeSort(nums, l, r)` + `merge(nums, l, mid, r)` preserving stability via `left[i] <= right[j]` in Java (#912).',
    'O(n log n) best, average, and worst case',
    'O(n) temporary merge array + O(log n) stack',
    [
      'Using `<` instead of `<=` when merging left & right, losing stability on equal keys.',
      'Allocating unnecessary `n`-sized copy inside every recursion call instead of reusing one scratch buffer or `[r - l + 1]`.',
      'Base case `l >= r` missing when single element is reached.',
    ],
    [
      'Why is Merge Sort guaranteed O(n log n) worst-case while Quick Sort is O(n^2)?',
      'What makes Merge Sort stable?',
    ]
  ),
  33: d(
    'Day 32: Divide-and-conquer recursion and two-pointer array swaps.',
    'In-place primitive sorting (`Arrays.sort(int[])` Dual-Pivot Quicksort) with minimal memory overhead.',
    'Lomuto / Hoare partition trace (`pivot`, `i` <= pivot, `j` scanner) on `[4, 2, 7, 1, 3]` showing final pivot placement.',
    'Implement randomized pivot swap + `partition(nums, lo, hi)` cleanly, and apply two-way partitioning to Sort Array By Parity (#905).',
    'O(n log n) average / O(n^2) worst case',
    'O(log n) average stack space',
    [
      'Picking `nums[hi]` deterministically on sorted inputs, degrading Quick Sort to O(n^2) & StackOverflow.',
      'Forgetting to exclude already-placed `pivotIndex` (`lo..p-1`, `p+1..hi`).',
      'Infinite recursion in Hoare partitioning when pointer bounds aren’t strictly incremented.',
    ],
    [
      'How does randomized pivot selection make O(n^2) Quick Sort inputs practically negligible?',
      'Contrast Merge Sort vs Quick Sort for Arrays vs Linked Lists.',
    ]
  ),
  34: d(
    'Days 32–33: Partitioning and O(n log n) sorting.',
    '3-way priority bucketing and calendar interval consolidation.',
    '3-pointer Dutch National Flag invariant (`[0..low-1]=0`, `[low..mid-1]=1`, `[mid..high]=unknown`, `[high+1..n-1]=2`) + sorted interval overlap diagram (#56).',
    'Implement single-pass 3-way partition WITHOUT incrementing `mid` when swapping with `high` (#75), and sort `int[][]` with `(a, b) -> Integer.compare(a[0], b[0])` (#56).',
    'O(n) for Sort Colors / O(n log n) for Merge Intervals',
    'O(1) extra space (#75) / O(n) output (#56)',
    [
      'Incrementing `mid++` after swapping `nums[mid]` with `nums[high]` (unexamined element skipped!).',
      'Writing `(a, b) -> a[0] - b[0]` comparator which overflows on extreme negative/positive ints.',
      'Not sorting intervals before attempting contiguous merge.',
    ],
    [
      'Why do we NOT increment `mid` when swapping a `2` to `high`, whereas we DO increment `mid` after swapping a `0` to `low`?',
      'Why must `Integer.compare(a[0], b[0])` be used instead of `a[0] - b[0]`?',
    ]
  ),
  35: d(
    'Phase 3 Days 26–34: Binary Search, Bounds, BS on Answer, Rotated Arrays, Merge/Quick Sort & Applications.',
    'Index-flattened binary search over sorted 2D database tables (`Search a 2D Matrix` #74).',
    '2D matrix `[m x n]` flattened to `0 .. m*n - 1` mapping diagram: `row = mid / n`, `col = mid % n`.',
    'Solve Search a 2D Matrix (#74) in single `O(log(m * n))` Binary Search, then complete timed mixed Searching & Sorting drills.',
    'O(log(m * n))',
    'O(1)',
    [
      'Dividing/modding by `m` (rows) instead of `n` (columns) when mapping `mid` back to `(row, col)`.',
      'Confusing Matrix Search I (strictly continuous row->next row) with II (#240 top-right staircase).',
      'Omitting empty matrix guard (`m == 0 || n == 0`).',
    ],
    [
      'Why is `mid / cols` row and `mid % cols` column rather than dividing by `rows`?',
      'Given an unsorted array where you only need k-th/feasible min answer, how do you pick BS vs Sorting?',
    ]
  ),

  // Phase 4: Recursion and Linear Data Structures (Days 36–50)
  36: d(
    'Phase 1 Methods & Call Stack basics.',
    'Hierarchical parsers, recursive file walks, and divide-and-conquer function decomposition.',
    'Vertical Call Stack push/pop diagram tracing `f(4) -> f(3) -> f(2) -> f(1) [base]` and unwinding return values upward.',
    'Structure every recursive function cleanly with explicit Base Case first -> Work -> Recursive Call -> Combine, and test Power of Two (#231).',
    'O(log n) for halving / O(n) linear recursion',
    'O(depth) call-stack frames',
    [
      'Missing base case or reaching negative/zero input without guard, triggering `StackOverflowError`.',
      'Forgetting to return the recursive result (`return solve(n / 2);`).',
      'Putting side effects at the wrong side (pre-recursion vs post-recursion).',
    ],
    [
      'Draw the call stack for recursive `f(3)`: what occupies stack memory at peak depth?',
      'What happens in JVM memory when recursion depth exceeds ~10,000 frames?',
    ]
  ),
  37: d(
    'Day 36: Base case, recursive step, and stack unwinding.',
    'Modular exponentiation in RSA cryptography (`x^n mod m`) and mathematical recurrences.',
    'Binary exponentiation recursion tree (`pow(2, 10) -> pow(4, 5) -> 4 * pow(16, 2)`) dropping 10 steps down to 4.',
    'Implement recursive factorial, digit sum, string reverse, and `myPow(x, long N)` (#50) handling `n = Integer.MIN_VALUE` safely via `long`.',
    'O(log |n|) fast power (#50) / O(digits) digit sum',
    'O(log |n|) stack frames',
    [
      'Negating `n = Integer.MIN_VALUE` as `int` (`-n` stays `-2147483648` -> infinite recursion!).',
      'Calling `myPow(x, n/2) * myPow(x, n/2)` twice which degrades `O(log n)` back to `O(n)`.',
      'Base case missing `n == 0 -> 1.0`.',
    ],
    [
      'Why does computing `half = myPow(x, n/2)` once make Fast Power `O(log n)` instead of `O(n)`?',
      'Why must `n` be widened to `long` when negating `Integer.MIN_VALUE`?',
    ]
  ),
  38: d(
    'Days 36–37: Linear and branching recursive calls.',
    'Tracing multi-branch recursion complexity and recognizing redundant overlapping calls before DP.',
    'Fibonacci recursion tree for `fib(5)` circling duplicate `fib(3)` & `fib(2)` subtrees + char-array `(l, r)` swap trace (#344).',
    'Pass explicit left/right index parameters into recursive array/string helpers (avoid substring copies in Java!) and trace `fib(n - 1) + fib(n - 2)` (#509).',
    'O(n) char[] swap (#344) / O(2^n) naive Fibonacci (#509)',
    'O(n) stack depth',
    [
      'Creating new `s.substring(1)` on every call making string recursion O(n^2) time and space.',
      'Thinking `fib(n)` takes O(n) time when naive dual recursion takes exponential O(2^n).',
      'Stopping array recursion at `l == r` vs `l >= r`.',
    ],
    [
      'Why does recursive `Reverse String` on `char[]` take O(n) stack space while iterative Two Pointers takes O(1)?',
      'Why is naive recursive `fib(n)` O(2^n) while its stack depth is only O(n)?',
    ]
  ),
  39: d(
    'Day 38: Branching recursion trees.',
    'Generating feature combinations, power sets, and exhaustive search spaces.',
    'Binary pick/skip recursion tree for `[1, 2, 3]` (showing all 8 leaves) and `for (i = start..n-1)` backtracking trace with duplicate sort skip (#90).',
    'Snapshot `res.add(new ArrayList<>(path))` on every call, recurse with `i + 1`, undo with `path.remove(path.size() - 1)`, and sort + skip `i > start && nums[i] == nums[i - 1]` (#90).',
    'O(n * 2^n)',
    'O(n) recursion stack + path',
    [
      'Writing `res.add(path)` without copying -> all saved results mutate to empty `[]` at the end.',
      'Omitting `Arrays.sort(nums)` before duplicate-skipping in Subsets II (#90).',
      'Using `i > 0` instead of `i > start`, wrongly skipping vertical depth repeats `[2, 2]`.',
    ],
    [
      'Explain why `i > start && nums[i] == nums[i-1]` allows `[2, 2]` vertically while blocking duplicate sibling `[2]` horizontally.',
      'Why must we copy `new ArrayList<>(path)` when recording a subset?',
    ]
  ),
  40: d(
    'Day 39: Subset generation and state restoration.',
    'Scheduling valid orderings, coin/budget combinations, and constraint satisfaction search.',
    'Decision tree comparing `Permutations` (`boolean[] used`, branching `n -> n-1 -> ... -> 1`) vs `Combination Sum` (`start = i` reuse with `remain -= nums[i]`).',
    'Use `used[]` boolean flags in Permutations (#46), pass `remain` target with `i` (same index for reuse) in Combination Sum (#39), and prune early if sorted.',
    'O(n * n!) Permutations / O(2^(T/M)) Combination Sum',
    'O(n) depth + boolean[]',
    [
      'Using `start` index in Permutations (misses earlier unused numbers) or forgetting to reset `used[i] = false` on backtrack.',
      'Re-generating duplicate combinations by looping from `0` instead of `start` in Combination Sum.',
      'Failing to return early on `remain < 0` causing infinite recursion when candidates exist.',
    ],
    [
      'Contrast `start = i + 1` (Subsets), `start = i` (Combination Sum reuse), and `used[]` (Permutations).',
      'How can sorting `candidates` speed up Combination Sum pruning?',
    ]
  ),
  41: d(
    'Java References & Phase 1 OOP classes.',
    'Memory allocators, undo history chains, and dynamic queues without contiguous reallocation.',
    'Node-and-arrow box diagram showing `head -> [val|next] -> [val|next] -> null` and `dummy -> head` rewiring during insert/delete at index 0.',
    'Build `ListNode` inner class + `MyLinkedList` (#707) maintaining `size` and dummy `head` sentinel to insert at head/tail/index and delete cleanly.',
    'O(1) head insert/delete; O(n) indexed traversal/get',
    'O(1) auxiliary per operation',
    [
      'Advancing `curr` right past tail without stopping at `prev` before deletion.',
      'Corrupting list by linking `curr.next = newNode` BEFORE saving `newNode.next = curr.next`.',
      'Not updating `head` or `size` when inserting/deleting at index `0`.',
    ],
    [
      'How does a sentinel `dummy` node eliminate null-head special cases in Linked Lists?',
      'Why is indexed `get(i)` O(n) in a Linked List vs O(1) in an Array?',
    ]
  ),
  42: d(
    'Day 41: Linked List node traversal and `next` pointer rewiring.',
    'Reversing transaction logs, splitting lists in Merge Sort, and palindrome half-checks.',
    '3-pointer swap diagram (`prev`, `curr`, `nextTemp`) step-by-step on `1 -> 2 -> 3 -> null`, plus `slow (+1)` & `fast (+2)` middle pointer table (#876).',
    'Reverse cleanly via `nextTemp = curr.next; curr.next = prev; prev = curr; curr = nextTemp;` (#206) and advance `while (fast != null && fast.next != null)` (#876).',
    'O(n)',
    'O(1) iterative (O(n) recursive reverse stack)',
    [
      'Reversing `curr.next = prev` before saving `nextTemp = curr.next`, losing the rest of the list.',
      'Dereferencing `fast.next.next` without checking `fast != null && fast.next != null`.',
      'Returning `curr` (which ends as `null`) instead of `prev` (the new head).',
    ],
    [
      'Trace both iterative O(1)-space and recursive O(n)-space Linked List reversal.',
      'On an even-length list of 4 nodes, which middle node does `fast != null && fast.next != null` return?',
    ]
  ),
  43: d(
    'Day 42: Slow (+1) and fast (+2) pointer traversal.',
    'Detecting infinite symlink/dependency loops in O(1) memory.',
    'Circular track diagram showing meeting point (`slow == fast`) inside cycle, then resetting `slow = head` and stepping both +1 to collide at cycle entry (#142).',
    'Guard `fast != null && fast.next != null`, check reference equality `slow == fast` (NEVER `.val`!), and reset `slow = head` on #142.',
    'O(n)',
    'O(1) auxiliary space',
    [
      'Comparing `slow.val == fast.val` instead of node identity `slow == fast`.',
      'Assuming `slow == fast` on meeting is ALREADY the cycle start (it might be any point inside the cycle!).',
      'Using a `HashSet<ListNode>` when O(1) space is required.',
    ],
    [
      'Prove algebraically (`a = c`) why resetting `slow = head` finds the exact cycle entry node.',
      'Why do `fast (+2)` and `slow (+1)` always meet in a cycle without jumping past each other?',
    ]
  ),
  44: d(
    'Days 41–43: Dummy nodes and two-pointer spacing in Linked Lists.',
    'K-way stream merging and single-pass tail offset deletions.',
    'Spliced `dummy.next` tail-stitching diagram for two sorted lists (#21) and `n + 1` gap `slow/fast` bracket reaching `fast == null` when `slow` sits before target (#19).',
    'Attach remaining non-null list directly via `tail.next = (l1 != null) ? l1 : l2;` (#21) and use `dummy -> head` so deleting the head node when `n == length` works effortlessly (#19).',
    'O(m + n) (#21) / O(L) single pass (#19)',
    'O(1) in-place node rewiring',
    [
      'Creating new `ListNode` objects instead of reusing existing nodes in O(1) space.',
      'Removing head node in `#19` (`n == list length`) without a `dummy` sentinel before `slow`.',
      'Looping until `l1 == null && l2 == null` instead of `l1 != null && l2 != null` + direct tail attach.',
    ],
    [
      'Why do we advance `fast` by `n + 1` steps from `dummy` rather than `n` steps in Remove Nth Node From End?',
      'After one list finishes in Merge Two Sorted Lists, why does `tail.next = remaining` take O(1)?',
    ]
  ),
  45: d(
    'Days 6 & 41: Arrays, Linked Lists, and LIFO access rules.',
    'Function call stacks, browser back history, expression undo/redo stacks.',
    'Vertical Stack push/pop/peek diagram tracking top pointer `[top]` in an array vs `ArrayDeque` head.',
    'Implement array-backed `MyStack` (overflow/underflow guards) AND idiomatic `Deque<Integer> st = new ArrayDeque<>()` (never legacy `java.util.Stack`) solving #682.',
    'O(1) push, pop, peek',
    'O(n)',
    [
      'Using legacy synchronized `java.util.Stack` (slow `Vector` lock overhead) instead of `ArrayDeque`.',
      'Calling `pop()` or `peek()` without checking `!stack.isEmpty()` (throws `NoSuchElementException` / `EmptyStackException`).',
      'Forgetting `Deque.push/pop` operates at the SAME end (LIFO), whereas `offer/poll` is FIFO.',
    ],
    [
      'Why does Java documentation recommend `ArrayDeque` over `java.util.Stack`?',
      'Compare array-backed vs linked-list-backed Stack pros and cons.',
    ]
  ),
  46: d(
    'Day 45: `ArrayDeque` LIFO push/pop/peek discipline.',
    'Compiler bracket syntax validators and O(1) minimum-telemetry stacks.',
    'Bracket push/match trace on `"{[()]}"` vs `"{[(])}"` (#20) and dual-sync `[val, currentMin]` stack diagram (#155).',
    'Push expected closing bracket (or match opening pair cleanly) and check `stack.isEmpty()` at the end (#20); store `int[]{val, Math.min(val, min)}` in `MinStack` (#155).',
    'O(1) per MinStack op / O(n) for Valid Parentheses',
    'O(n)',
    [
      'Returning `true` at the end of Valid Parentheses without verifying `stack.isEmpty()` (fails on `"(("`).',
      'Calling `stack.pop()` when `stack.isEmpty()` on unmatched closing `")"`.',
      'Popping only top value without updating tracked min in `MinStack`.',
    ],
    [
      'Trace `Valid Parentheses` on `""`, `"("`, `")"`, `"([)]"`, and `"{[]}"`.',
      'Explain how `MinStack` achieves O(1) `getMin()` without scanning.',
    ]
  ),
  47: d(
    'Days 45–46: LIFO stack operations and index storage.',
    'Stock span calculators, daily weather next-warmer predictors, and histogram bounds.',
    'Step-by-step monotonic decreasing stack of *indices* on `temps = [73, 74, 75, 71, 69, 72]`, highlighting when cooler indices pop and compute `ans[idx] = i - idx`.',
    'Push indices onto `Deque<Integer> stack = new ArrayDeque<>()`, popping `while (!stack.isEmpty() && temps[i] > temps[stack.peek()])`, then solve #739 and #496.',
    'O(n) amortized total time',
    'O(n) index stack',
    [
      'Storing temperature values instead of array indices in the stack (cannot compute day distance `i - idx`).',
      'Using `>=` instead of `>` when strictly *warmer* temperature is required.',
      'Assuming nested `while` inside `for` makes runtime `O(n^2)` instead of `O(n)`.',
    ],
    [
      'Why is the inner `while (!stack.isEmpty() ...)` loop still O(n) total across the whole array?',
      'When would you use an increasing monotonic stack instead of a decreasing one?',
    ]
  ),
  48: d(
    'Day 45–46: Array/List data structure indexing & LIFO vs FIFO.',
    'Audio/network ring buffers, OS round-robin task schedulers, and BFS level queues.',
    'Circular array diagram (`capacity = k`) showing `front`, `rear = (front + size) % k`, and wrap-around after dequeuing.',
    'Implement `MyCircularQueue` (#622) cleanly tracking `front`, `size`, and `capacity` (avoiding full-vs-empty ambiguity cleanly) plus Java `Queue` (`offer`, `poll`, `peek`).',
    'O(1) enQueue / deQueue / Front / Rear',
    'O(k) fixed capacity',
    [
      'Ambiguous `front == rear` check failing to distinguish full vs empty circular queue (track `size`!).',
      'Computing negative `rear` index on `CircularDeque` without `(idx - 1 + cap) % cap`.',
      'Using `Queue.remove()` / `element()` which throw exceptions instead of `poll()` / `peek()`.',
    ],
    [
      'How does tracking `size` cleanly resolve the `front == rear` full vs empty ambiguity?',
      'What is the difference between `Queue.offer/poll` and `add/remove` in Java?',
    ]
  ),
  49: d(
    'Day 48: FIFO `ArrayDeque` Queue operations.',
    'Sliding API rate-limiters over recent 3000ms timestamps and adapter data structures.',
    'Timestamp FIFO trace `ping(1)->[1]`, `ping(100)->[1,100]`, `ping(3001)->[1,100,3001]`, `ping(3002)->evict 1->[100,3001,3002]`.',
    'Evict stale items via `while (!q.isEmpty() && q.peek() < t - 3000) q.poll()` (#933), and rotate `size - 1` queue elements on push for #225.',
    'O(1) amortized `ping(t)` / O(n) single-queue push (#225)',
    'O(n) queue elements',
    [
      'Dropping timestamps `<= t - 3000` instead of `< t - 3000` (inclusive `[t - 3000, t]` window!).',
      'Polling only once with `if` instead of `while` when multiple old timestamps expire together.',
      'Rotating `size` times instead of `size - 1` times when implementing Stack using 1 Queue (#225).',
    ],
    [
      'Why is `RecentCounter.ping(t)` O(1) amortized even though it contains a `while` eviction loop?',
      'How can one single Queue simulate a LIFO Stack cleanly?',
    ]
  ),
  50: d(
    'Phase 4 Days 36–49: Recursion, Backtracking, Linked Lists, Stacks & Queues.',
    'Message broker buffering using dual-stack amortized O(1) queues (#232).',
    'Dual-stack (`inStack`, `outStack`) diagram showing bulk reversal pour only when `outStack.isEmpty()`.',
    'Implement `MyQueue` (#232) moving `in` -> `out` ONLY when `out.isEmpty()`, then run timed mixed Phase 4 drills across Recursion, LL, Stack, and Queue.',
    'O(1) amortized per Queue op (#232)',
    'O(n)',
    [
      'Pouring `inStack` into `outStack` unconditionally while `outStack` still has older elements (destroys FIFO order!).',
      'Reversing back and forth on every single `pop`/`peek` degrading amortized O(1) to O(n).',
      'Missing base cases or null pointer checks during mixed assessment problems.',
    ],
    [
      'Prove why each element in `Implement Queue using Stacks` moves at most twice (O(1) amortized).',
      'Review: Which linear structure (LL, Monotonic Stack, Deque, or Fast/Slow pointers) solves each Phase 4 pattern?',
    ]
  ),

  // Phase 5: Trees, BST and Heaps (Days 51–65)
  51: d(
    'Phase 4: Recursion call stacks and node reference pointers.',
    'HTML DOM trees, OS folder hierarchies, and JSON AST syntax trees.',
    'Labeled Binary Tree diagram marking Root, Internal Nodes, Leaves, Edge Height vs Node Depth, and Complete/Balanced/Skewed shapes.',
    'Define `TreeNode(int val, TreeNode left, TreeNode right)` and implement recursive Preorder traversal (#144) checking `if (node == null) return;` first.',
    'O(n) node visits',
    'O(h) call stack (O(log n) balanced, O(n) skewed)',
    [
      'Confusing Depth (distance from Root downward) with Height (longest path to Leaf upward).',
      'Dereferencing `root.left` without `if (root == null)` guard.',
      'Assuming every Binary Tree has `height == O(log n)` (skewed trees are `O(n)`!).',
    ],
    [
      'State the difference between node Depth, node Height, Complete Binary Tree, and Full Binary Tree.',
      'What is the maximum number of nodes at level `k` and total height `h`?',
    ]
  ),
  52: d(
    'Day 51: `TreeNode` structure and recursive tree visits.',
    'Preorder (serialize/copy), Inorder (sorted BST extraction), Postorder (bottom-up deletion/expression eval).',
    'Euler-tour path diagram around a 7-node tree marking exact Preorder (left side), Inorder (bottom), and Postorder (right side) visit stamps.',
    'Implement recursive Preorder (#144), Inorder (#94), and Postorder (#145) cleanly, plus iterative `ArrayDeque` Inorder traversal.',
    'O(n)',
    'O(h) recursion or explicit stack',
    [
      'Swapping left/right order vs root placement in Pre/In/Post definitions.',
      'Pushing null children onto iterative traversal stack without guards.',
      'Using global class fields across multiple test calls without clearing between runs.',
    ],
    [
      'Give one real problem use case where Postorder is mandatory vs Preorder.',
      'Walk through iterative Inorder traversal using a stack.',
    ]
  ),
  53: d(
    'Day 48 Queues & Day 52 Tree Traversals.',
    'Shortest hierarchical steps, UI org-chart level rendering, and broadcast trees.',
    'Floor-by-floor BFS Queue snapshot trace (`size = q.size()`) grouping nodes cleanly into `[[3], [9, 20], [15, 7]]` (#102).',
    'Poll exact `int levelSize = q.size();` before the inner `for (0..levelSize-1)` loop, enqueue non-null `left` and `right` children.',
    'O(n)',
    'O(w) max level width (up to O(n) on last level)',
    [
      'Not snapshotting `int size = q.size()` before looping (inner loop mixes levels!).',
      'Enqueuing `null` children and triggering `NullPointerException` when reading `curr.val`.',
      'Returning empty outer list checks omitted when `root == null`.',
    ],
    [
      'Why does `int sz = q.size()` cleanly separate tree levels inside a single Queue loop?',
      'In a complete binary tree of `n` nodes, what is the worst-case Queue size in BFS vs DFS stack?',
    ]
  ),
  54: d(
    'Day 52–53: Tree DFS recursion and BFS traversal.',
    'Calculating structural balance depths and mirroring UI layout trees.',
    'Skewed one-child tree trap diagram (`1 -> null, right: 2`) proving `minDepth` cannot simply take `1 + min(0, right)`! + subtree swap trace (#226).',
    'Compute `maxDepth = 1 + max(left, right)` (#104), handle `left == null` / `right == null` separately in `minDepth` (#111), and swap `left`/`right` pointers (#226).',
    'O(n)',
    'O(h)',
    [
      'Returning `1 + min(minDepth(left), minDepth(right))` on a node with only ONE child -> returns `1` instead of path to actual leaf!',
      'Overwriting `root.left = invert(root.right)` without saving old `root.left`.',
      'Confusing leaf base case (`left == null && right == null`) with null node.',
    ],
    [
      'Why does `minDepth` fail if you apply the `maxDepth` formula swapping `max` -> `min`?',
      'Trace Invert Binary Tree using both DFS and BFS.',
    ]
  ),
  55: d(
    'Day 54: Recursive tree matching and root-to-leaf propagation.',
    'Comparing structural XML/JSON trees and verifying cumulative budget/score paths.',
    'Dual-cursor mirror recursion diagram (`t1.left vs t2.right`, `t1.right vs t2.left`) for #101 + leaf-only subtraction trace for Path Sum (#112).',
    'Check null-pair equivalence `(p == null && q == null)` vs single null `(p == null || q == null)` (#100/#101) and check `remain == node.val` ONLY at leaves (`node.left == null && node.right == null`) (#112).',
    'O(n)',
    'O(h)',
    [
      'Returning `true` in Path Sum when hitting `null` (`remain == 0`) at a non-leaf node with one child.',
      'Checking `p.val == q.val` before ensuring both `p` and `q` are non-null.',
      'Using `isSameTree` alignment instead of mirror alignment in Symmetric Tree (#101).',
    ],
    [
      'Why must Path Sum check `root.left == null && root.right == null` instead of checking `root == null && targetSum == 0`?',
      'Write the exact mirror recursive check for Symmetric Tree.',
    ]
  ),
  56: d(
    'Day 54–55: Postorder subtree height calculation.',
    'Minimizing network broadcast diameter and verifying AVL height invariants.',
    'Postorder height return (`max(l, r) + 1`) vs diameter edge update (`maxDiameter = max(ans, l + r)`) diagram at every node (#543).',
    'Compute height bottom-up in single O(n) DFS, updating `best = Math.max(best, l + r)` (#543) and returning `-1` sentinel early if `|l - r| > 1` (#110).',
    'O(n) single pass (vs O(n^2) top-down height calls)',
    'O(h)',
    [
      'Calling `height(node.left)` and `height(node.right)` repeatedly at every node -> degrades O(n) to O(n^2).',
      'Confusing edge-count diameter (`l + r`) with node-count diameter (`l + r + 1`).',
      'Returning `best` from recursive `height` helper instead of `1 + max(l, r)`.',
    ],
    [
      'How does returning `-1` from Balanced Binary Tree DFS avoid O(n^2) recomputation cleanly?',
      'Can the longest diameter in a tree NOT pass through the root? Give a small example.',
    ]
  ),
  57: d(
    'Day 56: Bottom-up DFS propagation and level-order snapshots.',
    'Git merge-base common ancestor resolution and silhouette/horizon tree rendering.',
    'Postorder LCA bubble-up trace showing `left != null && right != null` returning the split ancestor (#236) + right-first DFS (`depth == res.size()`) diagram (#199).',
    'Return `root` when `root == null || root == p || root == q`, recurse both sides, and return `root` if both return non-null (#236); collect last node per BFS level or right-first DFS (#199).',
    'O(n)',
    'O(h) / O(w)',
    [
      'Forgetting that `p` itself can be an ancestor of `q` (returning `p` works cleanly!).',
      'Collecting only `node.right` links in Right Side View (#199) and missing a deeper left branch sticking out below!',
      'Using `.val` equality instead of node references when tree values aren’t unique.',
    ],
    [
      'Why does going right-first (`right` then `left`) with `if (depth == res.size()) res.add(node.val)` always give Right Side View?',
      'Trace LCA(#236) when `q` lies inside `p`’s own subtree.',
    ]
  ),
  58: d(
    'Day 52: Inorder traversal and binary tree links.',
    'In-memory sorted indexes and range-partitioned lookup dictionaries.',
    'BST invariant diagram showing EVERY node in left subtree `< node.val <` EVERY node in right subtree + O(h) search/leaf-insert trace (#701).',
    'Route search/insertion left (`val < root.val`) or right (`val > root.val`) recursively or iteratively, attaching new `TreeNode(val)` at the first `null` branch (#701).',
    'O(h) (O(log n) balanced; O(n) skewed)',
    'O(1) iterative / O(h) recursive',
    [
      'Modifying unrelated subtrees instead of returning `node` upward after `node.left = insert(...)`.',
      'Assuming BST height is always `log n` even when sorted insertions skew it to a linked list.',
      'Not handling duplicate equality rules cleanly.',
    ],
    [
      'Contrast time complexity of Search/Insert on a Balanced BST vs a Skewed BST.',
      'How do iterative and recursive BST insertions attach the new node?',
    ]
  ),
  59: d(
    'Day 58: BST ordering invariant and insertion.',
    'Validating ordered index integrity and removing keys safely from B-tree/BST tables.',
    'Counterexample diagram (`10 -> left:5, right:15 -> left:6` where `6 < 10` violates ancestor bound!) + 3 deletion cases diagram (0 children, 1 child, 2 children -> inorder successor replacement) (#450).',
    'Validate BST with `(Long.MIN_VALUE, Long.MAX_VALUE)` range narrowing (#98), search in O(h) (#700), and delete 2-child node by copying min of right subtree then deleting min (#450).',
    'O(n) validate / O(h) search & delete',
    'O(h)',
    [
      'Checking only immediate children (`left.val < root.val < right.val`) in Validate BST (#98).',
      'Using `Integer.MIN_VALUE` / `MAX_VALUE` bounds which fail when a root node actually holds `-2147483648` or `2147483647`!',
      'Dropping left subtree during 2-child BST deletion (#450).',
    ],
    [
      'Why must Validate BST propagate `long min, long max` bounds down every subtree?',
      'Walk through deleting a BST node that has TWO non-null children.',
    ]
  ),
  60: d(
    'Days 58–59: BST validation, Inorder ordering, and Binary Tree LCA.',
    'Order-statistic database queries and O(h) ancestor lookups on sorted keys.',
    'Inorder counter trace stopping at `k == 0` (#230) vs BST split check (`p.val < cur.val && q.val < cur.val -> go left`) (#235).',
    'Track counter `rem` during Inorder traversal with early return (#230) and trace O(h) iterative / O(1) space LCA split check (#235).',
    'O(h + k) Kth Smallest / O(h) BST LCA',
    'O(h) stack (#230) / O(1) iterative (#235)',
    [
      'Collecting all `n` elements in an `ArrayList` in #230 when stopping at the `k`-th visited node saves time & space.',
      'Checking left-or-right split blindly without exploiting `p.val < root.val && q.val < root.val` in BST LCA (#235).',
      'Mutating instance fields cleanly vs passing mutable state.',
    ],
    [
      'Why is Inorder traversal sorted on every valid BST?',
      'Contrast General Tree LCA (#236) complexity vs BST LCA (#235) complexity.',
    ]
  ),
  61: d(
    'Phase 3 Sorting & Day 51 Complete Binary Trees.',
    'Live leaderboard streaming, top-K monitoring, and priority task dispatching.',
    'Tree-to-Array bijection diagram for `[1, 3, 5, 7, 9, 6]` showing `parent=(i-1)/2`, `left=2i+1`, `right=2i+2` and Min-Heap vs Max-Heap invariants.',
    'Implement `KthLargest` (#703) maintaining a Min-Heap (`PriorityQueue<Integer>`) capped at size `k` so `peek()` always returns the k-th largest in O(1).',
    'O(log k) per `add()` / O(1) `peek()`',
    'O(k)',
    [
      'Using a Max-Heap storing all `n` stream items when a size-`k` Min-Heap stores only `k`.',
      'Evicting BEFORE adding (`if (pq.size() == k && val < pq.peek())`) cleanly vs `offer` then `if (pq.size() > k) poll()`.',
      'Mixing 0-based vs 1-based heap array parent formulas.',
    ],
    [
      'Given child index `i` in a 0-indexed Heap array, what are its parent, left child, and right child indices?',
      'Why is a Heap represented inside a plain array instead of `TreeNode` pointers?',
    ]
  ),
  62: d(
    'Day 61: Array-backed binary heap invariants.',
    'In-place O(n log n) Heap Sort when deterministic O(1) auxiliary space is required.',
    'Sift-up (bottom-up swap on insert) and Sift-down (root replacement swap with smaller/larger child) trace tables + bottom-up `i = n/2 - 1 .. 0` Heapify diagram.',
    'Code `heapifyDown(arr, n, i)`, `heapifyUp(arr, i)`, `extractTop`, and full in-place Heap Sort (`O(n)` build + `n` extract swaps) cleanly, plus solve #506.',
    'O(n) bottom-up build; O(n log n) Heap Sort',
    'O(1) in-place auxiliary',
    [
      'Stopping `heapifyDown` after a single swap instead of continuing down the heap until invariant restores.',
      'Checking `right < heapSize` before comparing `arr[right]` with `arr[left]`.',
      'Confusing Max-Heap (ascending Heap Sort output) with Min-Heap.',
    ],
    [
      'Why is Floyd bottom-up `heapify` O(n) rather than O(n log n)?',
      'Is Heap Sort stable? Explain why or why not.',
    ]
  ),
  63: d(
    'Days 61–62: Heap operations and Java Comparators (Day 34).',
    'Nearest-neighbor k-closest spatial search and CPU multi-core priority queues.',
    'Max-Heap capped at size `k` for `(x^2 + y^2)` distances: evicting farthest point whenever `pq.size() > k` (#973).',
    'Use Java `PriorityQueue` (`offer`, `poll`, `peek`), `Comparator.reverseOrder()`, and custom max-heap comparator `(a, b) -> Integer.compare(dist(b), dist(a))` safely (#973).',
    'O(n log k)',
    'O(k)',
    [
      'Writing `(a, b) -> b - a` which causes integer overflow on extreme values (`Integer.MIN_VALUE`).',
      'Using `Math.sqrt(x*x + y*y)` unnecessarily when squared `x*x + y*y` preserves order identically.',
      'Forgetting `PriorityQueue` iteration (`for (x : pq)`) is NOT sorted order — always `poll()`!',
    ],
    [
      'Why does iterating over a Java `PriorityQueue` with `for-each` NOT yield sorted elements?',
      'Why is `Integer.compare(b, a)` safer than `b - a` in Comparators?',
    ]
  ),
  64: d(
    'Days 61–63: Java `PriorityQueue` Min/Max Heaps.',
    'Streaming top-k ranking and collision/resource reduction simulations.',
    'Min-Heap size-`k` eviction trace on `[3, 2, 1, 5, 6, 4], k = 2` (#215) and Max-Heap smash trace (`poll y, poll x -> if y != x offer y - x`) (#1046).',
    'Solve Kth Largest (#215) with size-`k` Min-Heap (plus Quickselect comparison) and Last Stone Weight (#1046) with `Comparator.reverseOrder()`.',
    'O(n log k) (#215) / O(n log n) (#1046)',
    'O(k) (#215) / O(n) (#1046)',
    [
      'Sorting all `n` elements when `k` is tiny (`k << n`).',
      'Polling from an empty `maxHeap` at the end of Last Stone Weight (#1046) without `pq.isEmpty() ? 0 : pq.peek()`.',
      'Confusing Kth Largest (Min-Heap of size k) with Kth Smallest (Max-Heap of size k).',
    ],
    [
      'Compare O(n log n) full sort vs O(n log k) Min-Heap vs O(n) average Quickselect for Kth Largest.',
      'What edge case occurs at the end of Last Stone Weight when the final two equal stones smash?',
    ]
  ),
  65: d(
    'Phase 5 Days 51–64: Trees, BSTs, Heapify & PriorityQueue.',
    'Trending hashtag aggregation (#347) and real-time p50 median latency monitors (#295).',
    'Two-Heaps balance diagram (`smallMaxHeap` <= `largeMinHeap`, `|sizes| <= 1`) updating live median on `[1, 2, 3]` (#295) + Frequency Map -> size-`k` Min-Heap / Bucket Sort (#347).',
    'Implement `MedianFinder` (#295) maintaining `maxHeap.size() >= minHeap.size()` cleanly after every `addNum`, and solve #347 via Freq Map + PriorityQueue (and O(n) Bucket Sort).',
    'O(n) / O(n log k) (#347); O(log n) addNum, O(1) findMedian (#295)',
    'O(n)',
    [
      'Reading integer average `(max + min) / 2` instead of `/ 2.0` double return in Find Median (#295).',
      'Inserting into `minHeap` directly without passing through `maxHeap` first, breaking `maxHeap.peek() <= minHeap.peek()`.',
      'Using a Max-Heap of all unique keys in `#347` instead of a Min-Heap capped at `k` or frequency buckets.',
    ],
    [
      'Trace `MedianFinder` on `[5, 15, 1, 3]` proving both size and ordering invariants hold after each insert.',
      'Compare Heap vs Bucket Sort for Top K Frequent Elements.',
    ]
  ),

  // Phase 6: Advanced Patterns (Days 66–78)
  66: d(
    'Phase 3 Sorting + Phase 5 Comparator priority thinking.',
    'Freight truck payload packing, coin dispensing, and fractional resource allocation.',
    'Sorting boxes descending by `unitsPerBox` (`[5,10], [3,9], [4,7], [2,5]`) and filling `truckSize` greedily step-by-step (#1710).',
    'Identify greedy choice property, sort pairs descending by unit yield using `Integer.compare(b[1], a[1])`, and cap each take with `Math.min(box[0], remaining)`.',
    'O(n log n) sort',
    'O(1) extra excluding sort stack',
    [
      'Assuming Greedy always works on discrete 0/1 problems (e.g., arbitrary coin denominations where DP is needed).',
      'Taking entire box count when `remaining < box[0]`.',
      'Sorting ascending instead of descending by reward/unit.',
    ],
    [
      'What two properties guarantee a Greedy algorithm finds the global optimum?',
      'Give a coin set example where greedy largest-coin-first FAILS while DP succeeds.',
    ]
  ),
  67: d(
    'Day 66: Sorting-based greedy choices.',
    'Matching limited inventory sizes cleanly to sorted customer requests and register change.',
    'Two-pointer sorted match (`g=[1,2,3]`, `s=[1,1]`) (#455) + register `$5 / $10` count table proving why `$10 + $5` beats `3 x $5` on `$20` bill (#860).',
    'Sort `g` and `s` cleanly in Assign Cookies (#455) and track exact `five` and `ten` bill counts cleanly in Lemonade Change (#860).',
    'O(n log n + m log m) (#455) / O(n) (#860)',
    'O(1) extra space',
    [
      'Using three `$5` bills before using `$10 + $5` when making `$15` change (wastes flexible `$5` bills!).',
      'Advancing child pointer `i` even when cookie `s[j]` was too small to satisfy `g[i]`.',
      'Assuming bills arrive sorted in Lemonade Change.',
    ],
    [
      'Prove by exchange argument why giving `$10 + $5` before `3 x $5` is always optimal in Lemonade Change.',
      'Why must both `greed[]` and `cookies[]` be sorted in Assign Cookies?',
    ]
  ),
  68: d(
    'Day 66–67: Greedy invariant tracking.',
    'Minimizing hop counts in packet routing over range-capable links.',
    'Max-reach frontier line trace `[0..2, 3..3, 1..4]` (#55) and implicit BFS jump window `[curEnd, farthest]` increment diagram (#45).',
    'Maintain `maxReach = Math.max(maxReach, i + nums[i])` with early `if (i > maxReach) return false;` (#55), and increment jumps when `i == curEnd` (#45).',
    'O(n)',
    'O(1)',
    [
      'Iterating up to `i == nums.length - 1` inside Jump Game II `#45` causing an extra fake jump at the last index!',
      'Using `O(n^2)` DP when simple O(n) `maxReach` / window greedy solves both cleanly.',
      'Not stopping immediately in `#55` when `i > maxReach`.',
    ],
    [
      'Explain why Jump Game II loops `i < nums.length - 1` instead of `i < nums.length`.',
      'How does Jump Game I (`maxReach`) connect to Jump Game II’s `[curEnd, farthest]` window?',
    ]
  ),
  69: d(
    'Day 34 Sorting + Day 66 Interval ordering intuition.',
    'Calendar event merging and timeline reservation coalescing.',
    'Timeline segment diagram showing 3 phases of Insert Interval (#57): strictly before (`end < newStart`), overlapping union `[min(start), max(end)]`, strictly after.',
    'Solve Merge Intervals (#56) via start-sort + merge last, and Insert Interval (#57) in O(n) single pass appending all 3 phases cleanly without re-sorting.',
    'O(n log n) (#56) / O(n) (#57)',
    'O(n) output',
    [
      'Omitting overlap condition `interval[0] <= newInterval[1]` in Insert Interval (adjacent touching `[1,3]` and `[3,5]` DO overlap!).',
      'Mutating `newInterval` only partially or forgetting to append `newInterval` if loop finishes before Phase 3.',
      'Re-sorting already sorted intervals in `#57` degrading O(n) to O(n log n).',
    ],
    [
      'Trace Insert Interval when `newInterval` goes at the very start, middle, or very end of `intervals`.',
      'When two intervals `[a, b]` and `[c, d]` (`a <= c`) exist, what is the exact condition that they overlap?',
    ]
  ),
  70: d(
    'Day 69: Sorted interval overlap conditions.',
    'Maximizing scheduled talks in one room (#435) and sizing peak conference rooms (#253).',
    'Timeline proof showing earliest-END sort keeps room free for `#435`, vs Min-Heap of earliest finishing active meetings on `[0,30], [5,10], [15,20]` (#253).',
    'Sort by END time (`Integer.compare(a[1], b[1])`) for Non-overlapping Intervals (#435); sort by START + Min-Heap of end times (or chronological starts/ends pointers) for Meeting Rooms II (#253).',
    'O(n log n)',
    'O(1) extra (#435) / O(n) heap (#253)',
    [
      'Sorting Non-overlapping Intervals (#435) by START time instead of END time (a long early meeting `[1, 100]` ruins everything!).',
      'Comparing `minHeap.peek() < start` instead of `<=` (`[0, 10]` and `[10, 20]` reuse the SAME room!).',
      'Confusing #435 (removals for 1 room) with #253 (peak rooms needed simultaneously).',
    ],
    [
      'Explain why Non-overlapping Intervals sorts by END time while Meeting Rooms II sorts by START time.',
      'Compare Min-Heap vs two-sorted-arrays sweep for Meeting Rooms II.',
    ]
  ),
  71: d(
    'Day 47 Monotonic Stack + Day 48 ArrayDeque.',
    'Streaming peak latency / temperature tracking over rolling fixed windows.',
    'Decreasing `ArrayDeque` of *indices* trace on `[1, 3, -1, -3, 5, 3, 6, 7], k = 3`: showing front eviction `i - k` and back smaller-pop.',
    'Evict expired front `while (!dq.isEmpty() && dq.peekFirst() <= i - k)`, pop smaller back `while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i])`, push `i`, record `nums[dq.peekFirst()]` once `i >= k - 1`.',
    'O(n) amortized',
    'O(k) deque size',
    [
      'Storing values instead of indices in the deque (cannot detect when max fell out of `[i - k + 1, i]`!).',
      'Popping only `< nums[i]` instead of `<= nums[i]` (harmless for value, slower eviction) or failing to pop from `Back`.',
      'Recording `ans` before reaching first full window `i >= k - 1`.',
    ],
    [
      'Prove why Sliding Window Maximum takes O(n) time instead of O(n * k) or O(n log k).',
      'Contrast Monotonic Stack (#739) with Monotonic Deque (#239).',
    ]
  ),
  72: d(
    'Day 8 Strings & Day 51 Tree Node links.',
    'Autocomplete search dropdowns, IP longest-prefix routing tables, and spell checkers.',
    'Prefix Trie node-chain diagram for `"apple"`, `"app"`, `"apt"` showing shared prefix edges and `isEnd = true` flags.',
    'Design `class TrieNode { TrieNode[] children = new TrieNode[26]; boolean isEnd; }` and write `insert`, `search`, and `startsWith` in O(L), solving #14 with prefix logic.',
    'O(L) per word operation',
    'O(Total characters * 26)',
    [
      'Returning `true` in exact `search()` without checking `node.isEnd` (`"app"` matches `"apple"` falsely!).',
      'Re-allocating `children` inside loops or forgetting `ch - \'a\'` offset.',
      'Confusing `startsWith` (only path exists) with `search` (`path exists && node.isEnd`).',
    ],
    [
      'Why does Trie prefix lookup take O(wordLength) independent of how many millions of words exist?',
      'When does a HashSet beat a Trie, and when does a Trie win?',
    ]
  ),
  73: d(
    'Day 72: `TrieNode[26]` and `isEnd` structure.',
    'Regex wildcard dictionary lookups and prefix search APIs.',
    'DFS recursion branching diagram when `word.charAt(idx) == \'.\'` explores all non-null `node.children[0..25]` paths (#211).',
    'Build complete `Trie` class (#208) and add recursive `dfs(word, idx, node)` for `.` wildcard branching in `WordDictionary` (#211).',
    'O(L) exact insert/search; O(26^dots * L) worst-case wildcard',
    'O(Total nodes * 26)',
    [
      'Iterating `0..25` in `#211` when character is an ordinary letter `a..z` (slow!), instead of direct O(1) child hop.',
      'Checking `node == null` AFTER looping children instead of returning `false` cleanly at base guard.',
      'Using global loop mutation that stops checking remaining non-null children when branch 1 returns `false`.',
    ],
    [
      'How does `.` wildcard search in `#211` combine Trie traversal with DFS backtracking?',
      'What happens at `idx == word.length()` in the `search` DFS helper?',
    ]
  ),
  74: d(
    'Day 40: Backtracking Choose -> Explore -> Undo.',
    'Constraint satisfaction solvers, circuit/PCB layout spacing, and puzzle verification.',
    '4x4 chessboard showing `r - c + n` (`\` main diagonal) and `r + c` (`/` anti-diagonal) boolean occupancy formulas for row-by-row placement.',
    'Place 1 queen per row (`backtrack(row)`) checking O(1) `cols[c]`, `d1[row - c + n]`, `d2[row + c]`, marking & restoring after recursion (#51).',
    'O(n!) upper bound',
    'O(n) board/diagonal sets + recursion',
    [
      'Iterating over all `n^2` cells per queen placement instead of fixed `1 queen per row`, causing redundant permutations.',
      'Forgetting `+ n` offset on `row - c` producing negative array index!',
      'Scanning board lines on every cell placement (`O(n)` check) instead of `O(1)` boolean diagonal arrays.',
    ],
    [
      'Why are `row - col` and `row + col` invariant along all `/` and `\\` chess diagonals?',
      'How does row-by-row placement prune the search space from C(n^2, n) down to n!?',
    ]
  ),
  75: d(
    'Day 74: Constraint backtracking & Day 24 2D grids.',
    'Word-puzzle validation and palindromic segmentation in compilers/NLP.',
    '4-direction grid traversal diagram marking visited cell with `#` before recursing and restoring `ch` on backtrack (#79) + palindrome cut tree (#131).',
    'Loop over all start cells `(r, c)` matching `word.charAt(0)` (#79), mark/restore board in-place, and combine `isPal(l, r)` check with `path.add/remove` (#131).',
    'O(M * N * 3^L) Word Search / O(N * 2^N) Palindrome Partitioning',
    'O(L) / O(N) stack depth',
    [
      'Modifying `board[r][c] = "#"` without restoring original char on return (breaks future branches!).',
      'Counting `dirs = 4` instead of recognizing visited parent blocks immediate return -> `3^L`.',
      'Forgetting bounds check `r < 0 || c < 0 || r >= rows || c >= cols` BEFORE reading `board[r][c]`.',
    ],
    [
      'Why does Word Search prune immediately when `board[r][c] != word.charAt(idx)` before looping 4 directions?',
      'Contrast how Subsets and Palindrome Partitioning advance their start index.',
    ]
  ),
  76: d(
    'Day 2: Binary representation of integers and Java operators.',
    'Low-level bitflags, permissions bitmasks, network subnetting, and O(1)-space parity tricks.',
    '32-bit binary truth table (`&`, `|`, `^`, `~`, `<<`, `>>`, `>>>`) + step-by-step XOR cancellation table for `[3, 0, 1]` (#268).',
    'Practice bit operations: check `(n & (1 << i)) != 0`, set, clear, toggle, and cancel missing index `ans ^= i ^ nums[i]` in Missing Number (#268).',
    'O(n)',
    'O(1)',
    [
      'Writing `n & 1 == 0` in Java — `==` binds TIGHTER than `&` (compile error! always use `(n & 1) == 0`).',
      'Using signed arithmetic shift `>>` instead of unsigned `>>>` on negative 32-bit integers.',
      'Confusing `^` (bitwise XOR) with exponentiation (Java has NO `^` power operator).',
    ],
    [
      'Explain why `x ^ x == 0` and `x ^ 0 == x` solve Missing Number without sum overflow.',
      'What is the difference between `>>` and `>>>` in Java?',
    ]
  ),
  77: d(
    'Day 76: Bitwise XOR and mask shifting.',
    'Hardware popcount Hamming weights, checksums, and subset bitmask DP preparation.',
    'Brian Kernighan `n & (n - 1)` diagram clearing the lowest set bit (`1100 & 1011 = 1000`) in each step (#191) + DP relation `dp[i] = dp[i >> 1] + (i & 1)` (#338).',
    'Implement XOR array reduction (#136), Kernighan popcount loop `while (n != 0) { n &= (n - 1); count++; }` (#191), and `O(n)` bit-count DP (#338).',
    'O(n) (#136, #338) / O(number of 1 bits) (#191)',
    'O(1) (#136, #191) / O(n) output (#338)',
    [
      'Looping `while (n > 0)` in Hamming Weight `#191` — fails on negative signed ints with MSB = 1! Always use `while (n != 0)`.',
      'Shifting right with `>>=` instead of `>>>=` on negative numbers (infinite `-1` loop!).',
      'Counting bits per number in `O(n log n)` when `dp[i >> 1] + (i & 1)` runs in `O(n)`.',
    ],
    [
      'Prove why `n & (n - 1)` clears exact rightmost `1` bit in binary.',
      'Why must Hamming Weight use `n != 0` + `>>>` (or Kernighan trick) in Java?',
    ]
  ),
  78: d(
    'Phase 6 Days 66–77: Greedy, Intervals, Monotonic Deque, Trie, N-Queens, Word Search & Bit Manipulation.',
    'Circular deficit-reset greedy scheduling (`Gas Station` #134).',
    'Circular tank balance curve tracing `tank += gas[i] - cost[i]`: whenever `tank < 0`, prove why every start in `[start..i]` fails so `start = i + 1` (#134).',
    'Solve Gas Station (#134) in single `O(n)` / `O(1)` greedy pass tracking both `totalTank` and `currTank`, plus review Phase 6 patterns under timed assessment.',
    'O(n) (#134)',
    'O(1)',
    [
      'Resetting `start = i + 1` in `#134` without checking `totalGas >= totalCost` globally.',
      'Trying `O(n^2)` starting from every gas station when total deficit eliminates intermediate starts.',
      'Mixing interval sort order or missing bitmask parentheses in timed drills.',
    ],
    [
      'Prove why if a car runs out of gas starting at `A` and reaching `B`, no station strictly between `A` and `B` can reach `B` either.',
      'Rapid review: Distinguish Trie vs HashMap, and Backtracking vs Greedy.',
    ]
  ),

  // Phase 7: Graph Algorithms (Days 79–94)
  79: d(
    'Phase 5 Trees (DAG special case) & Phase 2 arrays.',
    'Social follow graphs, road intersections, and microservice call topologies.',
    'Directed vs Undirected vertex/edge sketch highlighting `inDegree[v]` and `outDegree[v]` on Trust Graph (`N = 3, [[1,3],[2,3]]` -> Judge 3 has `in=2, out=0`).',
    'Compute net degree score `score[u]--, score[v]++` in single `O(V + E)` edge scan identifying `score[i] == n - 1` cleanly (#997).',
    'O(V + E)',
    'O(V)',
    [
      'Assuming `n = 1` with empty `trust = []` has no judge (node 1 itself has net score `0 == n - 1`!).',
      'Counting only `inDegree == n - 1` without checking `outDegree == 0`.',
      'Confusing 0-indexed array slots with 1-indexed vertex IDs `1..n`.',
    ],
    [
      'What defines a Tree as a special case of a Graph?',
      'Contrast sparse graphs (`E ~ V`) vs dense graphs (`E ~ V^2`).',
    ]
  ),
  80: d(
    'Day 79: Graph vertices, edges, and directed vs undirected definitions.',
    'Routing tables (Adjacency List) vs dense all-pairs bitmasks/matrices (Adjacency Matrix).',
    'Side-by-side diagram converting edge list `[[0,1],[1,2],[2,0]]` into `int[3][3]` Matrix vs `List<List<Integer>>` Adjacency List.',
    'Construct both `int[][] adjMatrix` and `List<List<Integer>> adjList` cleanly from `int[][] edges` (remembering both `u->v` and `v->u` for undirected!) and solve #1791 in O(1).',
    'O(V + E) List build; O(V^2) Matrix build',
    'O(V + E) List; O(V^2) Matrix',
    [
      'Adding only directed `u -> v` when graph edges are undirected.',
      'Using an `O(V^2)` Adjacency Matrix when `V = 10^5` (triggers `OutOfMemoryError` / MLE!).',
      'Forgetting to initialize inner `new ArrayList<>()` for each vertex `0..V-1`.',
    ],
    [
      'Compare Adjacency List vs Adjacency Matrix across space, edge-existence check, and neighbor traversal.',
      'Why can Star Graph center (#1791) be identified strictly from just the first two edges in O(1)?',
    ]
  ),
  81: d(
    'Day 80 Graph Adjacency Lists + Day 53 BFS Level Queue.',
    'Shortest hop reachability, social degree-of-separation, and network discovery.',
    'Adjacency list BFS Queue trace with `boolean[] visited` marked *immediately on enqueue* starting from `source` until `destination` (#1971).',
    'Initialize `Queue<Integer> q = new ArrayDeque<>()`, set `visited[src] = true; q.offer(src);` BEFORE polling, and mark `visited[nbr] = true` right when offering (#1971).',
    'O(V + E)',
    'O(V)',
    [
      'Marking `visited[node] = true` AFTER `q.poll()` instead of on `q.offer()` — allows exponential duplicate enqueues on cycles/grids!',
      'Using BFS without `visited[]` on cyclic graphs -> infinite loop!',
      'Forgetting `source == destination` trivial check.',
    ],
    [
      'Why MUST `visited[next] = true` happen right before `queue.offer(next)` in Graph BFS?',
      'Explain why BFS takes O(V + E) time.',
    ]
  ),
  82: d(
    'Day 81: Adjacency lists and `visited[]` cycle protection.',
    'Reachability audits, maze path exploration, and garbage collection mark-sweep.',
    'Recursive DFS call tree vs explicit `ArrayDeque` DFS push/pop trace visiting rooms from `0` via keys (#841).',
    'Implement both recursive `dfs(u, adj, visited)` and iterative `ArrayDeque` DFS cleanly, checking `count == n` visited rooms in Keys and Rooms (#841).',
    'O(V + E)',
    'O(V)',
    [
      'StackOverflow on large line-graphs `V = 10^5` unless iterative `ArrayDeque` DFS is understood.',
      'Visiting the same neighbor repeatedly before marking `visited`.',
      'Checking edge count instead of unique visited vertex count `visitedCount == n`.',
    ],
    [
      'Contrast recursive DFS vs iterative stack DFS in traversal order and stack memory.',
      'When do you pick BFS over DFS, and vice versa?',
    ]
  ),
  83: d(
    'Days 81–82: Graph BFS and DFS.',
    'Satellite terrain segmentation, image flood-fill buckets, and region labeling.',
    'Implicit 4-directional grid graph diagram (`DIRS = {{-1,0},{1,0},{0,-1},{0,1}}`) sinking connected `"1"` land into `"0"` to count islands (#200) and return `1 + sum(4 dirs)` area (#695).',
    'Loop `r = 0..rows-1`, `c = 0..cols-1`; launch flood-fill DFS returning area (`1 + dfs(up) + dfs(down) + ...`) and track `maxArea` (#200 / #695).',
    'O(R * C)',
    'O(R * C) worst-case recursion/queue',
    [
      'Checking grid bounds AFTER reading `grid[r][c]` instead of BEFORE.',
      'Re-using `char[][]` grid `"1"` vs `int[][]` grid `1` types sloppily.',
      'Accumulating area inside a global variable without resetting to `0` per new island component.',
    ],
    [
      'How do we avoid allocating an extra `boolean[R][C]` visited grid in Number of Islands if input mutation is allowed?',
      'If BFS is used on a huge grid, when must cells be sunk (`\'0\'`) to avoid Memory Limit Exceeded?',
    ]
  ),
  84: d(
    'Days 82–83: Undirected graph DFS/BFS connected components.',
    'Detecting unintended bridging loops in LAN topologies and electrical grids.',
    'Undirected traversal tree highlighting why immediate `neighbor == parent` is NOT a cycle, whereas ANY other `visited[neighbor]` IS a cycle!',
    'Pass `(node, parent)` in DFS (or `int[]{node, parent}` in BFS Queue) across ALL unvisited components `0..n-1` to detect cycles cleanly and count components in #547.',
    'O(V + E)',
    'O(V)',
    [
      'Mistaking the undirected back-edge to immediate `parent` (`u <-> v`) for a graph cycle.',
      'Starting traversal ONLY from node `0` and missing cycles in disconnected components!',
      'Using 1D `parent` check on *directed* graphs (wrong!).',
    ],
    [
      'Why does checking `next != parent` suffice for cycle detection in Undirected Graphs?',
      'Why must cycle detection loop over every vertex `0..n-1` rather than starting only from vertex `0`?',
    ]
  ),
  85: d(
    'Day 84: Undirected cycle detection pitfalls.',
    'Detecting circular package dependencies, deadlocks, and cyclic formulas.',
    'Diamond DAG counterexample (`0->1, 0->2, 1->3, 2->3`) proving 2-state `visited` fails vs 3-state `state[u]`: `0=unvisited, 1=visiting (on stack), 2=safe/done` (#802).',
    'Implement 3-color DFS returning `true` immediately when encountering `state[nbr] == 1` (active ancestor on recursion path), marking `state[u] = 2` on exit (#802).',
    'O(V + E)',
    'O(V)',
    [
      'Using a 2-state `boolean[] visited` array -> flags harmless diamond DAG merges (`A->B->D`, `A->C->D`) as cycles!',
      'Forgetting to reset state from `1` (visiting) to `2` (safe/completed) after all outgoing neighbors finish.',
      'Assuming every node inside an outgoing path to a cycle is safe.',
    ],
    [
      'Draw a small 4-node DAG where 2-state `visited[]` falsely reports a cycle, and trace 3-color DFS on it.',
      'What does `state[u] == 1` signify during DFS?',
    ]
  ),
  86: d(
    'Day 85: Directed acyclic graphs (DAGs) and in-degree.',
    'Build-system target ordering (Maven/Gradle/Make) and task scheduler DAG execution.',
    "Kahn's BFS table showing initial `indegree[]`, popping `indegree == 0` nodes, decrementing neighbors' indegrees, and post-order DFS reversal.",
    "Code Kahn's algorithm (`indegree[]` + `Queue`) AND post-order DFS topological sort in Java, then identify zero-indegree sources in #1557.",
    'O(V + E)',
    'O(V + E)',
    [
      'Attempting topological sort on an undirected graph (only defined for DAGs!).',
      'Forgetting to verify `sorted.size() == V` in Kahn’s algorithm to detect blocked cycle nodes.',
      'Forgetting to reverse post-order DFS output (or failing to detect cycles separately in DFS).',
    ],
    [
      "Compare Kahn's BFS topological sort vs DFS topological sort.",
      'In #1557 (Minimum Vertices to Reach All Nodes in a DAG), why is the answer simply all vertices with `indegree == 0`?',
    ]
  ),
  87: d(
    'Day 86: Kahn’s BFS topological sort.',
    'Academic prerequisite planning and microservice startup dependency ordering.',
    'Edge direction trace converting `[course, prereq]` -> directed `prereq -> course`, peeling layer by layer via Kahn BFS (#207 / #210).',
    'Build `adj` with `adj.get(p[1]).add(p[0])`, increment `indegree[p[0]]++`, populate `order[idx++]` while polling, and return `idx == numCourses ? order : new int[0]` (#210).',
    'O(V + E)',
    'O(V + E)',
    [
      'Reversing edge direction (`p[0] -> p[1]`) accidentally putting the prerequisite *after* the course.',
      'Returning a partial array instead of `new int[0]` when a cycle exists in Course Schedule II (#210).',
      'Not tracking `taken` count cleanly.',
    ],
    [
      'In `prerequisites = [[1, 0]]`, which edge direction represents dependency order properly?',
      'Trace Course Schedule II when `numCourses = 2, prerequisites = [[1,0],[0,1]]`.',
    ]
  ),
  88: d(
    'Days 81–84: Graph BFS/DFS across multiple components.',
    '2-team conflict partitioning and register/channel assignment.',
    '2-coloring BFS diagram alternating `color 1` <-> `-1`, highlighting conflict edge on odd triangle (`1-2-3-1`) (#785).',
    'Use `int[] color` (`0=uncolored, 1=A, -1=B`), loop over all uncolored nodes `0..n-1` (graph may be disconnected!), color neighbors `-color[u]`, return `false` on `color[v] == color[u]`.',
    'O(V + E)',
    'O(V)',
    [
      'Running BFS only from node `0` and missing an odd cycle inside disconnected component `[3, 4, 5]`.',
      'Using `boolean[]` when 3 states (unvisited / Color A / Color B) are needed — use `int[]`.',
      'Forgetting `color[v] = -color[u]` when enqueuing.',
    ],
    [
      'State the graph-theory equivalence: a graph is Bipartite if and only if it contains no ___ cycles.',
      'Why must the outer loop iterate `0..n-1` in `isBipartite`?',
    ]
  ),
  89: d(
    'Day 81 & Day 83: Grid/Graph level-by-level BFS.',
    'Robot grid shortest-path navigation and unweighted minimum-hop routing.',
    '8-directional wave-expansion grid trace showing distance rings (`step = 1, 2, 3...`) from `(0, 0)` to `(n-1, n-1)` (#1091).',
    'Check blocked start/end (`grid[0][0] == 1 || grid[n-1][n-1] == 1`), seed BFS queue with `(0,0)`, expand 8 directions marking visited immediately (`grid[nr][nc] = 1`), return `dist` on arrival.',
    'O(n^2) grid cells',
    'O(n^2)',
    [
      'Trying DFS instead of BFS for shortest path (DFS finds *a* path, NOT guaranteed shortest!).',
      'Using only 4 directions instead of 8 directions in #1091.',
      'Skipping initial `grid[0][0] == 1` blocked check on 1x1 grids.',
    ],
    [
      'Why does unweighted BFS guarantee the shortest path on first discovery while DFS does not?',
      'What changes if edge weights vary (1, 5, 10)? (Preview Dijkstra!)',
    ]
  ),
  90: d(
    'Day 63 PriorityQueue + Day 89 Shortest Path intuition.',
    'GPS turn-by-turn lowest-latency routing (Google Maps / network OSPF).',
    '`dist[]` table & Min-Heap `PriorityQueue<int[]>` `(node, dist)` step-by-step relaxation trace on Network Delay Time (#743).',
    'Initialize `dist[]` to `INF`, push `(k, 0)`, skip stale heap entries (`if (d > dist[u]) continue;`), relax `if (d + w < dist[v])`, and find `max(dist[1..n])` (#743).',
    'O((V + E) log V)',
    'O(V + E)',
    [
      'Omitting stale-entry guard `if (d > dist[u]) continue;` causing redundant heap expansions.',
      'Stopping too early BEFORE popping target (distance is final ONLY when popped from Min-Heap!).',
      'Applying Dijkstra to graphs with negative edge weights.',
    ],
    [
      'Why can Dijkstra finalize `dist[u]` when `u` is POPPED from the Min-Heap (assuming non-negative weights)?',
      'Why does adding a negative edge weight break Dijkstra’s greedy invariant?',
    ]
  ),
  91: d(
    'Day 90: Edge relaxation in weighted shortest paths.',
    'Currency arbitrage negative-cycle checks and K-hop bounded flight routing (#787).',
    'Iteration `0..k` snapshot diagram showing why cloning `prevDist -> nextDist` (`Arrays.copyOf`) prevents relaxing more than 1 edge per round (#787).',
    'Run `k + 1` edge-relaxation sweeps using `int[] next = Arrays.copyOf(dist, n);` reading strictly from `dist[u]` when updating `next[v]` (#787); verify `dist[u] != INF` before adding.',
    'O(V * E) / O(K * E) (#787)',
    'O(V)',
    [
      'Updating `dist[]` in-place during Cheapest Flights Within K Stops (allows 2+ hops inside a single round!).',
      'Adding `dist[u] + w` when `dist[u] == Integer.MAX_VALUE` causing negative overflow!',
      'Using `K` iterations instead of `K + 1` edges (`K` stops == `K + 1` flights!).',
    ],
    [
      'Why does full Bellman-Ford run `V - 1` passes, and how does a `V`-th pass detect negative cycles?',
      'Why does K-stop routing (#787) require copying `dist` each round?',
    ]
  ),
  92: d(
    'Day 84: Connected components and cycle detection.',
    'Dynamic friend-circle merging, Kruskal MST cycles, and network cluster unioning.',
    'Forest pointer trace showing `find(x)` flattening ancestors to root (Path Compression) and attaching smaller tree under larger (`size[]` / `rank[]`) (#684).',
    'Write clean reusable `class DSU { int[] parent, size; int find(int x); boolean union(int a, int b); }` and return the first edge where `union(e[0], e[1]) == false` (#684).',
    'O(alpha(N)) amortized per op (near O(1))',
    'O(N)',
    [
      'Returning `parent[x]` instead of assigning `parent[x] = find(parent[x])` (forgetting path compression!).',
      'Omitting union-by-rank/size allowing degenerate linear chains.',
      'Checking `u == v` directly instead of `find(u) == find(v)` in union.',
    ],
    [
      'Trace how `parent[]` compresses during `find(4)` on `4 -> 3 -> 2 -> 1 -> 1`.',
      'How does DSU detect cycles in an undirected edge stream faster than re-running DFS?',
    ]
  ),
  93: d(
    'Day 90 PriorityQueue + Day 92 DSU.',
    'Minimum-cable fiber layout, grid power distribution, and clustering.',
    "Side-by-side diagram contrasting Kruskal's (sort all `E` edges -> greedily union acyclic edges) vs Prim's (grow tree via Min-Heap cut edge) on `#1584`.",
    "Solve Min Cost to Connect All Points (#1584) using Prim's O(N^2) dense MST (or Min-Heap) and Kruskal's + DSU stopping cleanly once `edgesUsed == n - 1`.",
    "O(E log E) Kruskal / O(N^2) dense Prim (#1584)",
    'O(V + E)',
    [
      'Continuing edge checks after `edgesUsed == V - 1` wasted work.',
      'Computing Euclidean float distance instead of Manhattan `|x1 - x2| + |y1 - y2|` in `#1584`.',
      'Forgetting `visited[]` check in Prim’s Min-Heap allowing MST cycles.',
    ],
    [
      "When does Prim's O(V^2) dense MST outperform Kruskal's O(E log E)?",
      'Prove why a Spanning Tree of `V` connected nodes always has exactly `V - 1` edges.',
    ]
  ),
  94: d(
    'Phase 7 Days 79–93: All Graph algorithms (BFS, DFS, Topo, Dijkstra, Bellman-Ford, DSU, MST).',
    'Deep graph replication (`Clone Graph` #133) and choosing the exact graph algorithm under timed pressure.',
    'Map-based `HashMap<Node, Node>` clone trace preserving cycles (`1 <-> 2`) without infinite recursion (#133) + Graph Algorithm Selector Flowchart.',
    'Put `new Node(node.val)` into `clonedMap` *before* looping neighbors (#133), then run timed graph diagnostics choosing among BFS / DFS / Topo / Dijkstra / Bellman-Ford / DSU.',
    'O(V + E) (#133)',
    'O(V)',
    [
      'Cloning neighbors BEFORE storing `map.put(node, copy)` -> infinite recursion on 2-cycles!',
      'Using BFS without checking weighted vs unweighted edges in timed problems.',
      'Mixing undirected vs directed cycle rules.',
    ],
    [
      'Summarize the 1-line decision rule choosing among: Unweighted BFS, Kahn Topo Sort, Dijkstra, Bellman-Ford, and DSU.',
      'Why does Clone Graph require putting the copy in `HashMap` BEFORE recursing on neighbors?',
    ]
  ),

  // Phase 8: Dynamic Programming (Days 95–108)
  95: d(
    'Day 38 Recursion Trees.',
    'Caching repeated expensive computations and optimizing multi-stage sequential cost decisions.',
    'Overlapping subproblem DAG vs greedy trap diagram on Min Cost Climbing Stairs (#746) showing both `take 1 step` and `take 2 steps` branches converging.',
    'Identify the 3 DP pillars: State `dp[i]`, Recurrence `cost[i] + min(dp[i-1], dp[i-2])`, and Base Cases `dp[0]=0, dp[1]=0`, solving #746.',
    'O(n)',
    'O(1) space-optimized / O(n) table',
    [
      'Picking locally cheaper step greedily (fails when cheap step leads directly onto a huge spike!).',
      'Confusing `top` of stairs (`index n` past the array!) with `index n - 1`.',
      'Starting DP coding without writing the exact English definition of `dp[i]`.',
    ],
    [
      'What are the two mandatory properties a problem needs for Dynamic Programming?',
      'Give a 3-element array where greedy min-next-step fails on Min Cost Climbing Stairs.',
    ]
  ),
  96: d(
    'Day 95: DP overlapping subproblems & Day 36 Recursion.',
    'Top-down memoization in expression evaluators and dynamic path counting.',
    'Fibonacci recursion tree pruned by `memo[n] != -1` lookup table, reducing 15 calls down to 6 unique calls (#70 Climbing Stairs).',
    'Take recursive helper `solve(i)`, add `int[] memo` initialized to `-1` (`Arrays.fill(memo, -1)`), check `if (memo[i] != -1) return memo[i];`, and store `return memo[i] = ...`.',
    'O(n)',
    'O(n) memo + recursion stack',
    [
      'Initializing `int[] memo` to `0` when valid DP answers themselves can be `0` -> cache miss loops! (Use `-1` or `Integer[]`).',
      'Missing base cases (`n <= 2`) before accessing `memo[n]`.',
      'Forgetting call-stack space is still `O(n)` in top-down memoization.',
    ],
    [
      'Why is `Arrays.fill(memo, -1)` safer than leaving `int[]` default `0`?',
      'Trace converting naive recursive Climbing Stairs (`O(2^n)`) to Memoization (`O(n)`).',
    ]
  ),
  97: d(
    'Day 96: Top-down Memoization.',
    'Eliminating recursion stack overhead in production Java services using iterative rolling variables.',
    'Table transformation chart: Top-Down (`solve(n) -> 0`) vs Bottom-Up Tabulation (`dp[0] -> dp[n]`) vs O(1) Rolling Variables (`a, b, c`) on Tribonacci (#1137).',
    'Convert recursion into bottom-up `for (int i = 3; i <= n; i++) dp[i] = ...`, then drop the `dp[]` array to 3 rolling variables `(t0, t1, t2)` (#1137).',
    'O(n)',
    'O(1) space-optimized (O(n) tabulation)',
    [
      'Iterating bottom-up in the WRONG direction so dependencies aren’t computed yet.',
      'Forgetting `n == 0` / `n == 1` early returns before initializing `dp[2]`.',
      'Shifting rolling variables in the wrong order (`t0 = t1` before reading!).',
    ],
    [
      'Compare Top-Down Memoization vs Bottom-Up Tabulation vs Space Optimization across stack safety and implementation.',
      'How many variables suffice to optimize 1D DP where `dp[i]` only depends on `dp[i-1]` and `dp[i-2]`?',
    ]
  ),
  98: d(
    'Day 97: Tabulation & O(1) rolling variables.',
    'Resource scheduling with non-adjacent cooldown constraints.',
    'Linear choice trace (`rob = max(skip: prev1, take: nums[i] + prev2)`) on `[2, 7, 9, 3, 1]` (#198) + splitting circular circle into two linear runs `0..n-2` & `1..n-1` (#213).',
    'Compress `House Robber` to `(prev2, prev1)` in O(1) space (#198), handle `n == 1` edge case cleanly before running `max(robLinear(0..n-2), robLinear(1..n-1))` (#213).',
    'O(n)',
    'O(1)',
    [
      'Forgetting `if (nums.length == 1) return nums[0];` in House Robber II `#213` (bounds `0..n-2` becomes empty!).',
      'Trying alternating even/odd sum parity greedy (fails on `[2, 1, 1, 2]` -> optimal is `2 + 2 = 4`!).',
      'Updating `prev2` after overwriting `prev1`.',
    ],
    [
      'Show a 4-house counterexample where summing even vs odd indices fails House Robber.',
      'Why does splitting House Robber II into `(0..n-2)` and `(1..n-1)` handle circular adjacency cleanly?',
    ]
  ),
  99: d(
    'Day 97: Bottom-up DP & Day 24 2D grids.',
    'Warehouse AGV grid routing and lowest-cost packet traversal.',
    '2D `dp[r][c]` fill table (`3x3`) showing top `[r-1][c]` + left `[r][c-1]` summation (#62) and rolling 1D `dp[col] += dp[col - 1]` compression (#64).',
    'Fill 2D table (or single row `int[] dp = new int[n]`), handling row `0` and col `0` boundary accumulation cleanly without index underflow (#62 / #64).',
    'O(m * n)',
    'O(n) 1D rolling array (or O(m * n) 2D)',
    [
      'Initializing first row/col to `grid[0][c]` directly instead of cumulative row/col prefix sums in `#64`.',
      'Compressing 2D to 1D row and iterating column backward accidentally.',
      'Integer combinatorics overflow when computing Unique Paths via factorial.',
    ],
    [
      'In 1D space-optimized Unique Paths (`dp[c] += dp[c - 1]`), what does `dp[c]` hold *before* the addition?',
      'How do base cases differ between Unique Paths (#62) and Minimum Path Sum (#64)?',
    ]
  ),
  100: d(
    'Day 99: 2D Grid DP transitions and rolling rows.',
    'Seam carving image compression and cascading multi-path cost routing.',
    'Bottom-up triangle collapse trace on `[[2],[3,4],[6,5,7],[4,1,8,3]]` showing why collapsing row `n-2..0` eliminates all left/right boundary checks (#120).',
    'Start from bottom row `triangle.get(n - 1)` in 1D `dp[]`, collapse upward `dp[c] = val + min(dp[c], dp[c+1])` (#120), and track 3 upper columns safely in #931.',
    'O(n^2)',
    'O(n) 1D rolling row',
    [
      'Updating top-down in `#931` in-place on the input matrix without cloning previous row -> corrupts adjacent right dependency!',
      'Using greedy smallest neighbor per row on Triangle (fails on `[[-1],[2,3],[1,-1,-3]]`).',
      'Missing column bounds `c - 1 >= 0` and `c + 1 < n` in Minimum Falling Path Sum.',
    ],
    [
      'Why does bottom-up DP make Triangle (#120) much cleaner than top-down tabulation?',
      'Why can’t you overwrite `dp[c]` left-to-right when transition reads `dp[c - 1]`, `dp[c]`, and `dp[c + 1]` from the previous row?',
    ]
  ),
  101: d(
    'Day 97: Tabulation & Day 39 Subset Decisions.',
    'Knapsack budget allocation and discrete resource selection without splitting items.',
    '2D `dp[item][cap]` vs 1D `dp[W]` table comparing **backward loop `w = W down to wt[i]`** vs forward bug on `weights=[2,3], W=5`.',
    'Write 2D 0/1 Knapsack, compress to 1D reverse-weight loop `for (int w = cap; w >= wt; w--)`, and solve Last Stone Weight II (#1049) via closest-to-`totalSum / 2` reduction.',
    'O(n * W)',
    'O(W) 1D space-optimized',
    [
      'Looping capacity `w` *forward* in 1D 0/1 Knapsack -> reuses the same item infinitely (turns 0/1 into Unbounded!).',
      'Mixing `boolean` Subset Sum (`dp[s] |= dp[s - x]`) with `max` value Knapsack.',
      'Not reducing Last Stone Weight II cleanly to minimizing `|S1 - S2| = total - 2 * S1`.',
    ],
    [
      'Prove why looping `w` from `W` down to `wt[i]` guarantees each item is picked at most once.',
      'How does Last Stone Weight II map directly onto 0/1 Subset Sum?',
    ]
  ),
  102: d(
    'Day 101: 0/1 Subset Sum backward capacity loop.',
    'Balanced workload/partition splitting across two servers.',
    'Subset DP `boolean[] dp` trace on `[1, 5, 11, 5]` (`target = 11`) (#416) and algebraic sign conversion `P = (total + target) / 2` (#494).',
    'Short-circuit odd `totalSum % 2 != 0` (#416) / parity mismatch `(total + target) % 2 != 0 || Math.abs(target) > total` (#494), then run backward 1D Subset Sum.',
    'O(n * target)',
    'O(target)',
    [
      'Forgetting `Math.abs(target) > totalSum` or negative `target` in Target Sum (#494) (`target = -1000` causes negative array size!).',
      'Iterating `s` forward in `dp[s] += dp[s - num]` and counting items multiple times.',
      'Not returning `false` immediately on odd `totalSum` in Partition Equal Subset Sum.',
    ],
    [
      'Show the 2-line algebra turning Target Sum (`+/-` signs) into Subset Sum Count.',
      'What two input conditions immediately yield `0` ways in Target Sum?',
    ]
  ),
  103: d(
    'Day 101–102: Distinguishing 0/1 vs Unbounded capacity loops.',
    'Optimal change dispensing and combinations count with reusable denominations.',
    'Comparison table contrasting **Coin Change I** (min coins, `amount + 1` sentinel) vs **Coin Change II** (outer `coin`, inner `amount` forward for Combinations, not Permutations!).',
    'Fill `dp[a]` using `amount + 1` sentinel (`dp[0] = 0`) looping forward (#322); loop `for (coin : coins)` OUTER and `for (a = coin..amount)` INNER in #518.',
    'O(coins.length * amount)',
    'O(amount)',
    [
      'Initializing sentinel to `Integer.MAX_VALUE` then computing `1 + dp[a - c]` -> signed int overflow to `-2147483648`!',
      'Putting `for (amount)` OUTSIDE `for (coin)` in Coin Change II `#518` -> counts ordered Permutations (`1+2` AND `2+1`) instead of Combinations!',
      'Returning `amount + 1` instead of `-1` when unreachable in `#322`.',
    ],
    [
      'Why does swapping the two `for` loops in Coin Change II switch between Combinations and Permutations?',
      'Why is `amount + 1` a safer unreachable sentinel than `Integer.MAX_VALUE`?',
    ]
  ),
  104: d(
    'Day 99 Grid DP & Day 8 Strings.',
    '`git diff` line matching, DNA sequence homology alignment, and plagiarism detection.',
    '2D `(m+1) x (n+1)` character match grid on `"abcde"` vs `"ace"` highlighting diagonal `+1` (`s1[i-1] == s2[j-1]`) vs `max(up, left)` (#1143).',
    'Pad row `0` and col `0` with `0`s, compare `text1.charAt(i - 1) == text2.charAt(j - 1)`, and optionally compress to two 1D rows / 1 row + `prevDiag` (#1143).',
    'O(m * n)',
    'O(min(m, n)) space-optimized (or O(m * n))',
    [
      'Accessing `text1.charAt(i)` instead of `i - 1` on a 1-indexed DP table -> `StringIndexOutOfBoundsException`!',
      'Dropping `prevDiagonal` (`dp[i-1][j-1]`) when compressing LCS to a 1D array.',
      'Confusing Longest Common *Subsequence* (non-contiguous allowed) with Longest Common *Substring* (contiguous reset to `0`).',
    ],
    [
      'Contrast DP transitions for Longest Common *Subsequence* vs Longest Common *Substring*.',
      'How would you reconstruct the actual LCS string from the 2D `dp` table?',
    ]
  ),
  105: d(
    'Day 104: Subsequence DP & Day 28 Lower-Bound Binary Search.',
    'Task chain scheduling, version upgrade compatibility, and stock uptrend length.',
    'O(n^2) `dp[i]` backward max scan trace + O(n log n) `tails[]` Patience Sorting replacement trace on `[10, 9, 2, 5, 3, 7, 101, 18]` (#300).',
    'Implement `Arrays.fill(dp, 1)` `dp[i] = max(dp[j] + 1)` cleanly, AND optimize with `tails[]` array + lower-bound Binary Search (`tails[idx] = num`) (#300).',
    'O(n^2) DP -> O(n log n) Binary Search',
    'O(n)',
    [
      'Initializing `dp[]` to `0` instead of `1` (every single element is an LIS of length `>= 1`!).',
      'Reading `dp[n - 1]` as the answer instead of `max(dp[0..n-1])` (LIS can end BEFORE the last index!).',
      'Thinking `tails[]` itself holds the actual subsequence (only its *length* is exact!).',
    ],
    [
      'Why does replacing a larger element inside `tails[]` preserve optimal LIS length cleanly?',
      'Why is the answer in O(n^2) LIS `max(dp[i])` rather than `dp[n - 1]`?',
    ]
  ),
  106: d(
    'Day 104: Dual-string 2D DP (`dp[i][j]`).',
    'Spell-check auto-correction distance (Levenshtein) and DNA mutation edit distance.',
    '2D grid trace on `"horse" -> "ros"` labeling exact 3 mismatch edits: Insert (`left`), Delete (`up`), and Replace (`diagonal`) + `dp[i][0]=i, dp[0][j]=j` (#72).',
    'Initialize base empty-string edge deletions (`dp[i][0] = i`, `dp[0][j] = j`), apply `dp[i-1][j-1]` on char match else `1 + min(insert, delete, replace)` (#72), and connect #583 (`m + n - 2*LCS`).',
    'O(m * n)',
    'O(min(m, n)) compressed (or O(m * n))',
    [
      'Leaving `dp[i][0] = 0` or `dp[0][j] = 0` from LCS! Converting `word1[0..i]` to `""` costs `i` deletions!',
      'Mixing up which cell direction (`[i][j-1]` vs `[i-1][j]`) represents Insert vs Delete.',
      'Not realizing `#583` Delete Operation can reduce directly to `m + n - 2 * LCS`.',
    ],
    [
      'Map all three 2D transitions (`dp[i-1][j]`, `dp[i][j-1]`, `dp[i-1][j-1]`) cleanly to Delete, Insert, and Replace.',
      'Why are `dp[i][0]` and `dp[0][j]` initialized to `i` and `j` instead of `0`?',
    ]
  ),
  107: d(
    'Days 104–106: 2D Subsequence & String DP.',
    'Palindrome distance bounds in bioinformatics and string compression.',
    'Side-by-side interval `[i][j]` diagonal fill trace vs `LCS(s, reverse(s))` diagram on `"bbbab"` -> `4` (#516).',
    'Implement `longestPalindromeSubseq` (#516) both via interval DP (`len = 2..n`) and cleanly via `LCS(s, new StringBuilder(s).reverse().toString())`.',
    'O(n^2)',
    'O(n^2) / O(n) compressed',
    [
      'Filling interval DP `dp[i][j]` row-by-row downward (`i = 0..n-1`) when `dp[i][j]` depends on `dp[i+1][j-1]` -> must loop `i` DOWNWARD or by length `len`!',
      'Confusing Longest Palindromic *Subsequence* (#516) with Longest Palindromic *Substring* (#5).',
      'Missing single-char base case `dp[i][i] = 1`.',
    ],
    [
      'Why does interval DP (`dp[i][j]` depending on `dp[i+1][j-1]`) iterate `i` from `n - 1` down to `0`?',
      'Show why `LCS(s, reverse(s))` always equals the Longest Palindromic Subsequence.',
    ]
  ),
  108: d(
    'Phase 8 Days 95–107: 1D, Grid, Knapsack, Coin Change, LCS, LIS & String DP.',
    'Tokenization/dictionary prefix segmentation (`Word Break` #139) + full DP pattern recognition.',
    'Prefix segmentation trace `dp[i] = any(dp[j] && dict.contains(s.substring(j, i)))` on `"leetcode"` (`[T,F,F,F,T,F,F,F,T]`) (#139).',
    'Pre-store `Set<String> dict`, seed `dp[0] = true`, break inner loop immediately once `dp[i] = true` (#139), then solve timed Easy & Medium mixed DP assessment.',
    'O(n^2 * L) substring slice / O(n * maxWordLen)',
    'O(n + dict size)',
    [
      'Using naive greedy prefix matching in Word Break (fails on `"catsanddog"` vs `"cats" + "cat"` prefixes!).',
      'Omitting `dp[0] = true` base state.',
      'Confusing 0/1 vs Unbounded capacity loops under timed pressure.',
    ],
    [
      'Summarize the 5-step DP framework (State -> Transition -> Base Case -> Iteration Order -> Space Optimization).',
      'Why does greedy fail Word Break (`wordDict = ["leet", "le", "etcode"]`)?',
    ]
  ),

  // Phase 9: Placement and Interview Preparation (Days 109–120)
  109: d(
    'Phases 1–2: Java Fundamentals, Arrays, Strings, Hashing & Two Pointers.',
    'Eliminating O(n) prefix/suffix arrays in high-throughput stream invariants (#42 Trapping Rain Water).',
    'Two-pointer inward sweep diagram (`l`, `r`, `leftMax`, `rightMax`) showing why `height[l] <= height[r]` guarantees exact trapped water at `l` (#42).',
    'Revise Array/String/Hashing/Two-Pointer triggers, then execute a timed drill solving Trapping Rain Water (#42) in O(n) time / O(1) space cleanly without hints.',
    'O(n) (#42)',
    'O(1)',
    [
      'Skipping Brute -> Prefix/Suffix Arrays (`O(n)` space) -> Two Pointers (`O(1)` space) explanation arc.',
      'Moving the taller pointer instead of the shorter pointer in `#42`.',
      'Returning negative water if `leftMax` is updated after subtracting.',
    ],
    [
      'Walk through upgrading Trapping Rain Water from O(n^2) brute -> O(n) space -> O(1) space.',
      'Timed check: what signals pick HashSet vs HashMap vs Two Pointers?',
    ]
  ),
  110: d(
    'Phases 2–3: Sliding Window, Prefix Sum & Binary Search.',
    'Tightest window substring matching under streaming character frequencies (#76).',
    'Window `have == need` trace diagram on `s = "ADOBECODEBANC", t = "ABC"` shrinking `left` while all target requirements stay met (#76).',
    'Revise Sliding Window vs Prefix+Map vs Binary Search on Answer, then execute a timed test on Minimum Window Substring (#76).',
    'O(|s| + |t|) (#76)',
    'O(1) ASCII frequency array',
    [
      'Forgetting duplicates in target `t` (e.g., `t = "AA"` requires count `== 2`, not just `>= 1`!).',
      'Recomputing map equality inside the inner loop degrading O(n) to O(n * |Sigma|).',
      'Missing empty string `""` return when `minLen == Integer.MAX_VALUE`.',
    ],
    [
      'Contrast when `have` increments/decrements in Minimum Window Substring.',
      'Timed drill: When is Prefix Sum + HashMap strictly needed instead of Variable Sliding Window?',
    ]
  ),
  111: d(
    'Phase 4: Recursion, Backtracking, Linked Lists & Stacks.',
    'O(1) in-memory cache eviction (`LRU Cache` #146) pairing `HashMap` + `Doubly Linked List`.',
    'Sentinel `head <-> ... <-> tail` Doubly Linked List + `HashMap<Integer, Node>` pointer diagram illustrating O(1) move-to-front on `get` and `head.next` eviction on `put`.',
    'Revise Phase 4 templates cleanly, then implement `LRUCache` (#146) bug-free with sentinel `head`/`tail` dummy nodes so `remove(node)` and `insertLast(node)` have zero null checks.',
    'O(1) both `get` and `put`',
    'O(capacity)',
    [
      'Using `java.util.LinkedList` without holding direct node references in the `HashMap` (eviction becomes O(n)!).',
      'Not updating position on `get()` or forgetting to update existing key on `put()` without eviction.',
      'Removing wrong LRU node before inserting new MRU node when capacity == 0/full.',
    ],
    [
      'Why does `HashMap<Integer, Node>` + custom Doubly Linked List beat `ArrayDeque` or `Singly Linked List` for LRU Cache?',
      'Trace edge case `capacity = 1` on `put(1,1), put(2,2), get(1)`.',
    ]
  ),
  112: d(
    'Phase 5: Binary Trees, BSTs & Heaps.',
    'Maximum gain aggregation across hierarchical networks (`Binary Tree Maximum Path Sum` #124).',
    'Postorder branch-gain clamping trace (`leftGain = max(0, dfs(left))`, `rightGain = max(0, dfs(right))`) showing single-branch upward return vs two-branch `maxSum` update (#124).',
    'Revise DFS/BFS/BST/PriorityQueue templates, then solve `#124` cleanly initializing `globalMax = Integer.MIN_VALUE` for all-negative trees.',
    'O(n) (#124)',
    'O(h)',
    [
      'Returning `node.val + leftGain + rightGain` up to parent (splits path illegally — parent can only use ONE branch!).',
      'Initializing `maxSum = 0` failing `[-3]` single-negative-node trees.',
      'Skipping BST `long` range bounds or PriorityQueue `k`-cap rules.',
    ],
    [
      'Explain why `dfs(node)` updates `maxSum` using BOTH left and right gains, yet returns only `node.val + max(leftGain, rightGain)` upward.',
      'Quick drill: compare Complexity of Search/Insert/Delete in BST vs Heap.',
    ]
  ),
  113: d(
    'Phase 6: Greedy, Intervals, Trie & Bit Manipulation.',
    'Bulk dictionary search across grids (`Word Search II` #212) pruning dead branches immediately.',
    'Trie + Grid DFS fusion trace showing board backtracking combined with removing matched `node.word = null` to avoid duplicate answers (#212).',
    'Revise Interval sorting, Trie, Bit masks & Backtracking invariants, then fuse `TrieNode` + 4-dir DFS cleanly to solve Word Search II (#212).',
    'O(M * N * 4 * 3^(L-1)) pruned sharply by Trie',
    'O(Total dictionary chars)',
    [
      'Running standalone Word Search #79 independently for each of 30,000 words -> guaranteed TLE instead of single Trie DFS!',
      'Adding duplicate found words multiple times when two paths match the same word (`word = null` deduplicates cleanly).',
      'Dropping visited `#` restoration on backtrack.',
    ],
    [
      'Why does building ONE Trie over `words[]` turn 30,000 repeated grid searches into one pass?',
      'How can leaf-pruning in the Trie further speed up `#212`?',
    ]
  ),
  114: d(
    'Phases 7–8: Graph Algorithms & Dynamic Programming.',
    'Shortest transformation chains in dictionaries (`Word Ladder` #127) & end-to-end Graph/DP synthesis.',
    'Unweighted BFS word-mutation graph trace (`"hit" -> "hot" -> "dot"/"lot" -> "dog"/"log" -> "cog"`) popping matched words immediately from `wordSet` (#127).',
    'Revise Graph decision rules (BFS/DFS/Topo/Dijkstra/Bellman-Ford/DSU) + DP taxonomy (1D/Grid/Knapsack/LCS/LIS/Edit), then solve Word Ladder (#127) via BFS + char `a..z` replacement.',
    'O(N * L^2 * 26) (#127)',
    'O(N * L)',
    [
      'Building explicit `O(N^2 * L)` all-pair edges instead of trying `26 * L` single-character swaps in `HashSet` (`O(L^2 * 26)`).',
      'Returning `level` starting at `0` instead of `1` (count number of words in sequence, not transitions!).',
      'Leaving matched words inside `wordSet` instead of removing on enqueue (duplicate BFS cycles!).',
    ],
    [
      'Why does trying `26` letters at each position (`26 * L`) beat pairwise word comparison when `N = 5000`?',
      'Graph vs DP check: why does Word Ladder use BFS rather than DP?',
    ]
  ),
  115: d(
    'All Phases 1–8: Timed 2-Problem Company Online Assessment Prep.',
    'Pacing a 90-minute 2-question product-company Online Assessment without hints.',
    'OA 90-minute time-budget table (`0–5m` read/constraints, `5–40m` Problem 1 + edge tests, `40–85m` Problem 2, `85–90m` overflow/null checks).',
    'Solve **Problem 1: Generate Parentheses (#22)** (`open < n`, `close < open` backtracking) + **Problem 2: Decode String (#394)** (`ArrayDeque` stack frame) under strict 90-minute timer.',
    'O(4^n / sqrt(n)) (#22) / O(output) (#394)',
    'O(n)',
    [
      'Using `String` `+` concatenation inside `Decode String` instead of `StringBuilder` stacks.',
      'Not tracking `close < open` invariant causing invalid `)(` strings in `#22`.',
      'Submitting without testing empty string, `k = 10` multi-digit counts, or nested brackets.',
    ],
    [
      'OA Strategy: How should you split 90 minutes between two Medium problems?',
      'Why must Decode String parse multi-digit `k` (`k = k * 10 + c - \'0\'`) instead of `c - \'0\'`?',
    ]
  ),
  116: d(
    'Day 115: 90-minute timed execution -> 120-minute 3-problem full OA simulation.',
    'Sustained accuracy and triage across 1 Easy/Med + 1 Med + 1 Hard in a 2-hour OA.',
    'Min-Heap K-way merge diagram pooling `k` list heads into a `PriorityQueue<ListNode>` (#23) + 120-minute OA triage pacing chart.',
    'Simulate 120 minutes across **Merge k Sorted Lists (#23)** (Min-Heap OR Divide-and-Conquer merge), **Number of Islands (#200)**, and **Jump Game (#55)** cleanly.',
    'O(N log k) (#23)',
    'O(k) PriorityQueue / O(1) iterative merge',
    [
      'Skipping `if (head != null)` before offering into `PriorityQueue<ListNode>` (`NullPointerException` on empty lists inside `lists[]`!).',
      'Spending 80 minutes stuck on the Hard problem before locking 100% passes on Problems 1 and 2.',
      'Leaving cycles in merged `ListNode` lists without `curr.next`.',
    ],
    [
      'Compare O(N log k) Min-Heap vs Divide-and-Conquer merging for `Merge k Sorted Lists`.',
      'During a 3-problem OA, how do you recover if you hit TLE on 14/15 test cases?',
    ]
  ),
  117: d(
    'All Phases 1–8 + Complexity Analysis.',
    'Live technical coding round evaluation: clarity, trade-off reasoning, edge cases, and clean Java.',
    'Structured 5-stage interview whiteboard script: Clarify -> Brute Force -> Optimization Insight (`DAG Memoization DFS` on #329) -> Dry Run -> Code & Edge Tests.',
    'Articulate every line, complexity bound, and edge case aloud while coding **Longest Increasing Path in a Matrix (#329)** (strictly increasing guarantees DAG, so memoized 4-dir DFS needs NO `visited[]`!).',
    'O(R * C) (#329)',
    'O(R * C)',
    [
      'Coding silently without verifying constraints (`n <= 200`, negative/zero values, duplicates).',
      'Adding unnecessary `visited[][]` cycle guards when strict inequality `>` already makes the graph acyclic (DAG).',
      'Hand-waving Big-O complexity without proving why each cell computes at most once.',
    ],
    [
      'Why does Longest Increasing Path in a Matrix require NO `visited[]` array despite exploring 4 directions?',
      'Practice speaking aloud: explain your Brute Force bottleneck before jumping to optimal.',
    ]
  ),
  118: d(
    'Phases 1–5 + Day 117 Interview Communication.',
    'Live 45-minute Core DSA Mock Round (Arrays, Strings, Hashing, Binary Search & Trees).',
    'Preorder + Inorder root-split diagram mapping `inMap.get(rootVal)` -> left size & right boundaries cleanly on `Construct Binary Tree` (#105).',
    'Conduct blind pattern selection (no topic hints!) and solve **#105** in O(n) using `HashMap<Integer, Integer> inIndex` + `preIdx` bounds in clean Java.',
    'O(n) with HashMap index lookup (vs O(n^2) linear scan)',
    'O(n)',
    [
      'Scanning `inorder[]` linearly on every node making tree construction `O(n^2)` on skewed trees.',
      'Computing right-subtree `preStart` offset wrong without `numsLeft = inRoot - inStart`.',
      'Forgetting base case `preStart > preEnd || inStart > inEnd -> null`.',
    ],
    [
      'Mock Follow-up: What changes if the input asks for Postorder + Inorder (#106) instead of Preorder + Inorder?',
      'Mock Core Check: HashSet/HashMap vs Binary Search trade-offs.',
    ]
  ),
  119: d(
    'Phases 4–8 + Day 118 Mock Practice.',
    'Live 45-minute Advanced Mock Round (Graphs, DP, Heaps, Recursion & In-place O(1) space tricks).',
    'Cyclic index-placement swap diagram placing value `x` (`1 <= x <= n`) at index `x - 1` on `[3, 4, -1, 1]` -> `[1, -1, 3, 4]` (#41 First Missing Positive).',
    'Execute blind hard/medium-hard mock round led by **First Missing Positive (#41)** (`while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) swap`), plus Graphs/DP follow-ups.',
    'O(n) (#41)',
    'O(1) auxiliary in-place',
    [
      'Allocating a `HashSet` (`O(n)` space) when the interviewer strictly requires `O(1)` extra space.',
      'Swapping into `nums[nums[i] - 1]` using `if` instead of `while`, OR infinite swapping when duplicate `nums[nums[i] - 1] == nums[i]` exists!',
      'Using non-cyclic index bounds causing `ArrayIndexOutOfBounds` on `<= 0` or `> n`.',
    ],
    [
      'Prove why the inner `while` swap loop in First Missing Positive is strictly O(n) total operations.',
      'How do you adapt under mid-interview follow-up constraint tighteners (`O(n)` space -> `O(1)` space)?',
    ]
  ),
  120: d(
    'Complete 119-Day Curriculum (Phases 1–9).',
    'End-to-end software engineer placement simulation: Coding + Core Java/OOP + System/Project Walkthrough + HR + Readiness Audit.',
    'Preorder `1,2,#,#,3,4,#,#,5,#,#` queue serialization & reconstruction stream diagram (#297) + 4-part STAR/Architecture project rubric.',
    'Complete the Final Simulation: solve **Serialize and Deserialize Binary Tree (#297)** cleanly in Java, pass rapid-fire Java/OOP/DBMS/OS/CN fundamentals, deliver a 3-minute project defense, and generate your **Final Placement Readiness Report**.',
    'O(n) Serialize & Deserialize (#297)',
    'O(n)',
    [
      'Omitting null markers (`#`) during serialization — impossible to reconstruct unique tree structure from Preorder alone!',
      'Explaining project tech buzzwords without explaining problem, trade-offs, bottlenecks, and measurable impact.',
      'Answering behavioral HR questions vaguely without concrete Situation-Task-Action-Result (STAR) structure.',
    ],
    [
      'Why does Preorder with null markers (`#`) uniquely reconstruct a Binary Tree while Preorder without `#` cannot?',
      'Final Review: Summarize all 7 End-Goal competencies and generate today’s Placement Readiness Report.',
    ]
  ),
};
