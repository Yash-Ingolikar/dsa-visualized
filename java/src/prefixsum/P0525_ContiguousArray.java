package prefixsum;

import java.util.HashMap;
import java.util.Map;

/**
 * 525. Contiguous Array (Medium)
 * https://leetcode.com/problems/contiguous-array/
 *
 * Given a binary array nums, return the maximum length of a contiguous subarray with an equal number
 * of 0 and 1.
 *
 * Example 1: nums = [0,1]       -> 2
 * Example 2: nums = [0,1,0]     -> 2
 * Example 3: nums = [0,1,1,1,1,1,0,0,0] -> 6
 *
 * Constraints: 1 <= nums.length <= 10^5, nums[i] is 0 or 1.
 *
 * Pattern: treat 0 as -1. Equal counts <=> subarray sum 0 <=> two equal prefix sums.
 * Store the FIRST index of each prefix sum to get the longest subarray.
 */
public class P0525_ContiguousArray {

    /** 1. Brute force: every subarray with a running balance. Time O(n^2), Space O(1). */
    public static int bruteForce(int[] nums) {
        int best = 0;
        for (int i = 0; i < nums.length; i++) {
            int balance = 0;
            for (int j = i; j < nums.length; j++) {
                balance += nums[j] == 1 ? 1 : -1;
                if (balance == 0) best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }

    /** 2. Optimal: first index of each running balance. Time O(n), Space O(n). */
    public static int findMaxLength(int[] nums) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);                 // balance 0 before the array starts
        int balance = 0, best = 0;
        for (int i = 0; i < nums.length; i++) {
            balance += nums[i] == 1 ? 1 : -1;
            Integer j = first.get(balance);
            if (j != null) best = Math.max(best, i - j);   // nums[j+1..i] has balance 0
            else first.put(balance, i);                    // keep only the first (earliest) index
        }
        return best;
    }

    public static void main(String[] args) {
        int[][] in = {{0, 1}, {0, 1, 0}, {0, 1, 1, 1, 1, 1, 0, 0, 0}, {1, 1, 1}, {0, 0, 1, 0, 0, 0, 1, 1}};
        int[] want = {2, 2, 6, 0, 6};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (findMaxLength(in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0525_ContiguousArray: all tests passed");
    }
}
