package twopointers;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * 15. 3Sum (Medium)
 * https://leetcode.com/problems/3sum/
 *
 * Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that
 * i != j, i != k, j != k, and nums[i] + nums[j] + nums[k] == 0.
 * The solution set must not contain duplicate triplets.
 *
 * Example 1: nums = [-1,0,1,2,-1,-4] -> [[-1,-1,2],[-1,0,1]]
 * Example 2: nums = [0,1,1]          -> []
 * Example 3: nums = [0,0,0]          -> [[0,0,0]]
 *
 * Constraints: 3 <= nums.length <= 3000, -10^5 <= nums[i] <= 10^5
 *
 * Pattern: sort, fix one number, then two pointers on the rest (Two Sum II inside a loop).
 */
public class P0015_ThreeSum {

    /** 1. Brute force: all triples, dedupe with a set of sorted triples. Time O(n^3), Space O(answer). */
    public static List<List<Integer>> bruteForce(int[] nums) {
        Set<List<Integer>> seen = new HashSet<>();
        int n = nums.length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                for (int k = j + 1; k < n; k++)
                    if (nums[i] + nums[j] + nums[k] == 0) {
                        List<Integer> t = Arrays.asList(nums[i], nums[j], nums[k]);
                        t.sort(null);
                        seen.add(t);
                    }
        return new ArrayList<>(seen);
    }

    /** 2. Fix i, then Two Sum with a HashSet for the remaining pair. Time O(n^2), Space O(n). */
    public static List<List<Integer>> hashSet(int[] nums) {
        Arrays.sort(nums);
        Set<List<Integer>> res = new HashSet<>();
        for (int i = 0; i < nums.length; i++) {
            Set<Integer> seen = new HashSet<>();
            for (int j = i + 1; j < nums.length; j++) {
                int need = -nums[i] - nums[j];
                if (seen.contains(need)) res.add(Arrays.asList(nums[i], need, nums[j]));
                seen.add(nums[j]);
            }
        }
        return new ArrayList<>(res);
    }

    /**
     * 3. Optimal: sort + two pointers. Time O(n^2), Space O(1) besides the output (and sort).
     * Sorting lets us (a) run the two-pointer Two Sum for each fixed nums[i], and
     * (b) skip duplicates by comparing with the neighbour, so no Set is needed.
     */
    public static List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (nums[i] > 0) break;                              // smallest is positive: no more zeros possible
            if (i > 0 && nums[i] == nums[i - 1]) continue;       // same first number: same triplets
            int left = i + 1, right = nums.length - 1;
            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (sum < 0) left++;
                else if (sum > 0) right--;
                else {
                    res.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    left++;
                    right--;
                    while (left < right && nums[left] == nums[left - 1]) left++;   // skip duplicate seconds
                }
            }
        }
        return res;
    }

    public static void main(String[] args) {
        int[][] in = {{-1, 0, 1, 2, -1, -4}, {0, 1, 1}, {0, 0, 0}, {-2, 0, 0, 2, 2}, {-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6}};
        for (int[] a : in) {
            Set<List<Integer>> want = new HashSet<>(bruteForce(a.clone()));
            Set<List<Integer>> b = new HashSet<>(hashSet(a.clone()));
            List<List<Integer>> c = threeSum(a.clone());
            if (!want.equals(b)) throw new AssertionError("hashSet " + Arrays.toString(a));
            if (!want.equals(new HashSet<>(c)) || c.size() != want.size()) throw new AssertionError("optimal " + Arrays.toString(a) + " " + c);
        }
        System.out.println("P0015_ThreeSum: all tests passed");
    }
}
