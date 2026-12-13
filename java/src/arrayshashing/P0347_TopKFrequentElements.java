package arrayshashing;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;

/**
 * 347. Top K Frequent Elements (Medium)
 * https://leetcode.com/problems/top-k-frequent-elements/
 *
 * Given an integer array nums and an integer k, return the k most frequent elements, in any order.
 * The answer is guaranteed to be unique.
 *
 * Example 1: nums = [1,1,1,2,2,3], k = 2 -> [1,2]
 * Example 2: nums = [1], k = 1           -> [1]
 *
 * Constraints: 1 <= nums.length <= 10^5, k is in [1, number of distinct elements].
 * Follow up: better than O(n log n).
 *
 * Pattern: count with a HashMap, then pick the top k: sort, heap of size k, or BUCKET SORT by frequency.
 */
public class P0347_TopKFrequentElements {

    /** 1. Count, then sort distinct values by frequency. Time O(n log n), Space O(n). */
    public static int[] sortByCount(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        List<Integer> keys = new ArrayList<>(count.keySet());
        keys.sort((a, b) -> count.get(b) - count.get(a));
        int[] out = new int[k];
        for (int i = 0; i < k; i++) out[i] = keys.get(i);
        return out;
    }

    /** 2. Count, then a min-heap of size k (evict the least frequent). Time O(n log k), Space O(n). */
    public static int[] heap(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        PriorityQueue<Integer> pq = new PriorityQueue<>((a, b) -> count.get(a) - count.get(b));
        for (int key : count.keySet()) {
            pq.offer(key);
            if (pq.size() > k) pq.poll();
        }
        int[] out = new int[k];
        for (int i = k - 1; i >= 0; i--) out[i] = pq.poll();
        return out;
    }

    /**
     * 3. Optimal: bucket sort by frequency. Time O(n), Space O(n).
     * A frequency is between 1 and n, so use it as an array index: buckets[f] = values seen f times.
     * Then walk buckets from n down to 1 collecting values until we have k.
     */
    @SuppressWarnings("unchecked")
    public static int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        List<Integer>[] buckets = new List[nums.length + 1];
        for (Map.Entry<Integer, Integer> e : count.entrySet()) {
            int f = e.getValue();
            if (buckets[f] == null) buckets[f] = new ArrayList<>();
            buckets[f].add(e.getKey());
        }
        int[] out = new int[k];
        int idx = 0;
        for (int f = nums.length; f >= 1 && idx < k; f--) {
            if (buckets[f] == null) continue;
            for (int v : buckets[f]) {
                if (idx < k) out[idx++] = v;
            }
        }
        return out;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 1, 1, 2, 2, 3}, {1}, {4, 4, 5, 5, 5, 6, 7, 7, 7, 7}, {-1, -1, 2}};
        int[] ks = {2, 1, 2, 1};
        int[][] want = {{1, 2}, {1}, {5, 7}, {-1}};
        for (int i = 0; i < in.length; i++) {
            check(sortByCount(in[i], ks[i]), want[i]);
            check(heap(in[i], ks[i]), want[i]);
            check(topKFrequent(in[i], ks[i]), want[i]);
        }
        System.out.println("P0347_TopKFrequentElements: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        int[] g = got.clone(), w = want.clone();
        Arrays.sort(g); Arrays.sort(w);
        if (!Arrays.equals(g, w)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
