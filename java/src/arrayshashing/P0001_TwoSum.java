package arrayshashing;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

/**
 * 1. Two Sum (Easy)
 * https://leetcode.com/problems/two-sum/
 *
 * Given an array of integers nums and an integer target, return indices of the two numbers such that
 * they add up to target. You may assume that each input has exactly one solution, and you may not use
 * the same element twice. You can return the answer in any order.
 *
 * Example 1: nums = [2,7,11,15], target = 9 -> [0,1]
 * Example 2: nums = [3,2,4],     target = 6 -> [1,2]
 * Example 3: nums = [3,3],       target = 6 -> [0,1]
 *
 * Constraints: 2 <= nums.length <= 10^4, -10^9 <= nums[i], target <= 10^9, exactly one answer.
 * Follow up: less than O(n^2) time?
 *
 * Pattern: HashMap of value -> index ("complement lookup").
 */
public class P0001_TwoSum {

    /** 1. Brute force: every pair. Time O(n^2), Space O(1). */
    public static int[] bruteForce(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                if (nums[i] + nums[j] == target) return new int[]{i, j};
        return new int[0];
    }

    /** 2. Sort (keeping original indices) + two pointers. Time O(n log n), Space O(n). */
    public static int[] sortTwoPointers(int[] nums, int target) {
        Integer[] idx = new Integer[nums.length];
        for (int i = 0; i < nums.length; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> Integer.compare(nums[a], nums[b]));
        int l = 0, r = nums.length - 1;
        while (l < r) {
            long sum = (long) nums[idx[l]] + nums[idx[r]];
            if (sum == target) {
                int a = idx[l], b = idx[r];
                return new int[]{Math.min(a, b), Math.max(a, b)};
            }
            if (sum < target) l++; else r--;
        }
        return new int[0];
    }

    /**
     * 3. Optimal: one-pass HashMap. Time O(n), Space O(n).
     * For each number, its partner must be target - x. Look it up among the numbers already seen.
     */
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> indexOf = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (indexOf.containsKey(need)) return new int[]{indexOf.get(need), i};
            indexOf.put(nums[i], i);
        }
        return new int[0];
    }

    public static void main(String[] args) {
        int[][] in = {{2, 7, 11, 15}, {3, 2, 4}, {3, 3}, {-3, 4, 3, 90}};
        int[] targets = {9, 6, 6, 0};
        int[][] want = {{0, 1}, {1, 2}, {0, 1}, {0, 2}};
        for (int i = 0; i < in.length; i++) {
            check(bruteForce(in[i], targets[i]), want[i]);
            check(sortTwoPointers(in[i], targets[i]), want[i]);
            check(twoSum(in[i], targets[i]), want[i]);
        }
        System.out.println("P0001_TwoSum: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
