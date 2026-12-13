package prefixsum;

import java.util.HashMap;
import java.util.Map;

/**
 * 560. Subarray Sum Equals K (Medium)
 * https://leetcode.com/problems/subarray-sum-equals-k/
 *
 * Given an array of integers nums and an integer k, return the total number of subarrays whose sum
 * equals k. A subarray is a contiguous non-empty sequence of elements.
 *
 * Example 1: nums = [1,1,1], k = 2 -> 2
 * Example 2: nums = [1,2,3], k = 3 -> 2   ([1,2] and [3])
 *
 * Constraints: 1 <= nums.length <= 2 * 10^4, -1000 <= nums[i] <= 1000, -10^7 <= k <= 10^7
 *
 * Pattern: prefix sum + HashMap of "how many times have I seen this prefix sum".
 * sum(i+1..j) = prefix[j] - prefix[i] = k  <=>  prefix[i] = prefix[j] - k.
 * NOTE: negatives are allowed, so a sliding window does NOT work here.
 */
public class P0560_SubarraySumEqualsK {

    /** 1. Brute force: every subarray with a running sum. Time O(n^2), Space O(1). */
    public static int bruteForce(int[] nums, int k) {
        int count = 0;
        for (int i = 0; i < nums.length; i++) {
            int sum = 0;
            for (int j = i; j < nums.length; j++) {
                sum += nums[j];
                if (sum == k) count++;
            }
        }
        return count;
    }

    /** 2. Optimal: prefix sum counts. Time O(n), Space O(n). */
    public static int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);                 // empty prefix: lets a subarray starting at index 0 count
        int prefix = 0, count = 0;
        for (int x : nums) {
            prefix += x;
            count += seen.getOrDefault(prefix - k, 0);
            seen.merge(prefix, 1, Integer::sum);
        }
        return count;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 1, 1}, {1, 2, 3}, {1, -1, 0}, {3, 4, 7, 2, -3, 1, 4, 2}, {1}};
        int[] ks = {2, 3, 0, 7, 0};
        int[] want = {2, 2, 3, 4, 0};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i], ks[i]) != want[i]) throw new AssertionError("brute " + i);
            if (subarraySum(in[i], ks[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0560_SubarraySumEqualsK: all tests passed");
    }
}
