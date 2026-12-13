package twopointers;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * 18. 4Sum (Medium)
 * https://leetcode.com/problems/4sum/
 *
 * Given an array nums of n integers, return an array of all the unique quadruplets
 * [nums[a], nums[b], nums[c], nums[d]] such that a, b, c, d are distinct and
 * nums[a] + nums[b] + nums[c] + nums[d] == target.
 *
 * Example 1: nums = [1,0,-1,0,-2,2], target = 0 -> [[-2,-1,1,2],[-2,0,0,2],[-1,0,0,1]]
 * Example 2: nums = [2,2,2,2,2],     target = 8 -> [[2,2,2,2]]
 *
 * Constraints: 1 <= nums.length <= 200, -10^9 <= nums[i], target <= 10^9
 *
 * Pattern: sort, fix two numbers with two loops, two pointers for the last two (3Sum with one more loop).
 */
public class P0018_FourSum {

    /** 1. Brute force: four loops + Set. Time O(n^4). */
    public static List<List<Integer>> bruteForce(int[] nums, int target) {
        Arrays.sort(nums);
        Set<List<Integer>> res = new HashSet<>();
        int n = nums.length;
        for (int a = 0; a < n; a++)
            for (int b = a + 1; b < n; b++)
                for (int c = b + 1; c < n; c++)
                    for (int d = c + 1; d < n; d++)
                        if ((long) nums[a] + nums[b] + nums[c] + nums[d] == target)
                            res.add(Arrays.asList(nums[a], nums[b], nums[c], nums[d]));
        return new ArrayList<>(res);
    }

    /**
     * 2. Optimal: sort + two loops + two pointers. Time O(n^3), Space O(1) besides output.
     * Use long for the sum: four values up to 10^9 overflow int.
     */
    public static List<List<Integer>> fourSum(int[] nums, int target) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        int n = nums.length;
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                int left = j + 1, right = n - 1;
                while (left < right) {
                    long sum = (long) nums[i] + nums[j] + nums[left] + nums[right];
                    if (sum < target) left++;
                    else if (sum > target) right--;
                    else {
                        res.add(Arrays.asList(nums[i], nums[j], nums[left], nums[right]));
                        left++;
                        right--;
                        while (left < right && nums[left] == nums[left - 1]) left++;
                    }
                }
            }
        }
        return res;
    }

    /** 3. Generalised k-Sum (recursion down to Two Sum). Time O(n^(k-1)). Good follow-up answer. */
    public static List<List<Integer>> kSum(int[] nums, long target, int start, int k) {
        List<List<Integer>> res = new ArrayList<>();
        if (start == nums.length) return res;
        if (k == 2) {
            int l = start, r = nums.length - 1;
            while (l < r) {
                long s = (long) nums[l] + nums[r];
                if (s < target || (l > start && nums[l] == nums[l - 1])) l++;
                else if (s > target) r--;
                else res.add(new ArrayList<>(Arrays.asList(nums[l++], nums[r--])));
            }
            return res;
        }
        for (int i = start; i < nums.length; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;
            for (List<Integer> sub : kSum(nums, target - nums[i], i + 1, k - 1)) {
                sub.add(0, nums[i]);
                res.add(sub);
            }
        }
        return res;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 0, -1, 0, -2, 2}, {2, 2, 2, 2, 2}, {1000000000, 1000000000, 1000000000, 1000000000}, {-3, -1, 0, 2, 4, 5}};
        int[] targets = {0, 8, -294967296, 2};
        for (int t = 0; t < in.length; t++) {
            Set<List<Integer>> want = new HashSet<>(bruteForce(in[t].clone(), targets[t]));
            List<List<Integer>> got = fourSum(in[t].clone(), targets[t]);
            int[] sorted = in[t].clone(); Arrays.sort(sorted);
            List<List<Integer>> k = kSum(sorted, targets[t], 0, 4);
            if (!want.equals(new HashSet<>(got)) || got.size() != want.size()) throw new AssertionError("optimal " + t + " " + got);
            if (!want.equals(new HashSet<>(k)) || k.size() != want.size()) throw new AssertionError("kSum " + t + " " + k);
        }
        System.out.println("P0018_FourSum: all tests passed");
    }
}
