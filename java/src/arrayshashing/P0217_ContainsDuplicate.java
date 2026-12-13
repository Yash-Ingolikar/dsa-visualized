package arrayshashing;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * 217. Contains Duplicate (Easy)
 * https://leetcode.com/problems/contains-duplicate/
 *
 * Given an integer array nums, return true if any value appears at least twice in the array,
 * and return false if every element is distinct.
 *
 * Example 1: nums = [1,2,3,1]             -> true
 * Example 2: nums = [1,2,3,4]             -> false
 * Example 3: nums = [1,1,1,3,3,4,3,2,4,2] -> true
 *
 * Constraints: 1 <= nums.length <= 10^5, -10^9 <= nums[i] <= 10^9
 *
 * Pattern: HashSet as "have I seen this before?" memory.
 */
public class P0217_ContainsDuplicate {

    /** 1. Brute force: compare every pair. Time O(n^2), Space O(1). */
    public static boolean bruteForce(int[] nums) {
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                if (nums[i] == nums[j]) return true;
        return false;
    }

    /** 2. Sort, then duplicates are neighbours. Time O(n log n), Space O(1) extra (modifies input). */
    public static boolean sorting(int[] nums) {
        int[] a = nums.clone();
        Arrays.sort(a);
        for (int i = 1; i < a.length; i++) if (a[i] == a[i - 1]) return true;
        return false;
    }

    /** 3. Optimal: HashSet. Time O(n), Space O(n). Set.add returns false if the value was already there. */
    public static boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums) {
            if (!seen.add(x)) return true;
        }
        return false;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 2, 3, 1}, {1, 2, 3, 4}, {1, 1, 1, 3, 3, 4, 3, 2, 4, 2}, {7}};
        boolean[] want = {true, false, true, false};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i] || sorting(in[i]) != want[i] || containsDuplicate(in[i]) != want[i])
                throw new AssertionError("case " + i);
        }
        System.out.println("P0217_ContainsDuplicate: all tests passed");
    }
}
